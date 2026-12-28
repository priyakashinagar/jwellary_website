import { Component } from "react";

/**
 * Last line of defence: if any page throws while rendering, show a branded recovery screen
 * instead of a blank page. Uses inline styles so it works even if a stylesheet failed.
 */
export class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("Unhandled UI error:", error, info?.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div
        role="alert"
        style={{
          minHeight: "100vh", display: "grid", placeItems: "center", textAlign: "center", padding: 24,
          background: "#1a0206 url('/velvet-bg.svg') center / cover", color: "#f5ece0", fontFamily: "Georgia, serif"
        }}
      >
        <div>
          <p style={{ letterSpacing: ".3em", fontSize: 13, color: "#c9a35c", margin: 0 }}>GAHNA</p>
          <h1 style={{ fontWeight: 400, fontSize: "clamp(30px, 5vw, 46px)", margin: "14px 0 10px" }}>Something went wrong</h1>
          <p style={{ color: "#d9c9b6", maxWidth: 460, lineHeight: 1.7, margin: "0 auto 26px" }}>
            We couldn’t load this page. Please refresh — if it keeps happening, our team has been notified.
          </p>
          <button
            onClick={() => window.location.assign("/")}
            style={{ padding: "14px 32px", border: 0, borderRadius: 4, background: "#c9a35c", color: "#1a0206", letterSpacing: ".18em", textTransform: "uppercase", cursor: "pointer" }}
          >
            Reload GAHNA
          </button>
        </div>
      </div>
    );
  }
}
