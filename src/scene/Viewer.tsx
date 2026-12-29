"use client";
import dynamic from "next/dynamic";
import { Component, useState, type ReactNode } from "react";
import type { SceneProps } from "@/features/Plan";
import { update } from "@/stores/booking";
const Room = dynamic(() => import("./Room"), {
  ssr: false,
  loading: () => <p role="status">Loading 3D controls…</p>,
});
class Boundary extends Component<
  { children: ReactNode; fail: () => void },
  { broken: boolean }
> {
  state = { broken: false };
  static getDerivedStateFromError() {
    return { broken: true };
  }
  componentDidCatch() {
    this.props.fail();
  }
  render() {
    return this.state.broken ? null : this.props.children;
  }
}
export default function Viewer(props: SceneProps) {
  const [problem, fail] = useState(""),
    [attempt, retry] = useState(0);
  return problem ? (
    <div className="fallback" role="alert">
      {problem}
      <div className="filters">
        <button
          onClick={() => {
            retry(attempt + 1);
            fail("");
          }}
        >
          Retry
        </button>
        <button onClick={() => update({ view: "2D" })}>Use 2D</button>
        <button onClick={() => update({ view: "List" })}>Use List</button>
      </div>
    </div>
  ) : (
    <Boundary
      key={attempt}
      fail={() => fail("3D could not load. Check WebGL or use another view.")}
    >
      <Room {...props} attempt={attempt} fail={fail} />
    </Boundary>
  );
}
