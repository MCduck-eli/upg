"use client";

import { Component, type ReactNode } from "react";

interface Props {
  fallback: ReactNode;
  children: ReactNode;
}

/** Keeps a failed model or a missing WebGL context from taking the page down. */
export class PartErrorBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error) {
    console.error("3D content failed to load:", error.message);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
