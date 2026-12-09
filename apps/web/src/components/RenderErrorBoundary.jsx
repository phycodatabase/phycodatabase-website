import React from 'react';

export default class RenderErrorBoundary extends React.Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error, info) {
    console.error(`Render gagal: ${this.props.name || 'aplikasi'}`, error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return this.props.fallback || (
      <section role="alert" className="my-6 rounded-xl border border-border bg-muted/30 p-6 text-foreground">
        <h2 className="text-lg font-semibold">Bagian ini belum dapat ditampilkan</h2>
        <p className="mt-2 text-sm text-muted-foreground">Data tetap tersimpan. Silakan coba lagi atau buka halaman lain.</p>
        <button type="button" className="mt-4 rounded-lg bg-primary px-4 py-2 text-primary-foreground" onClick={() => this.setState({ failed: false })}>Coba lagi</button>
      </section>
    );
  }
}
