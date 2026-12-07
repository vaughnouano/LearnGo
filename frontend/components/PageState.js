// Shows a loading text or an error box. Returns null when everything is fine,
// so a page can write:  const state = <PageState .../>; if (state) return state;
export default function PageState({ loading, error, onRetry }) {
  if (loading) return <p className="center-note">Loading…</p>;
  if (error) {
    return (
      <div className="alert alert-error">
        <p>{error}</p>
        {onRetry && <button className="btn btn-sm" onClick={onRetry}>Try again</button>}
      </div>
    );
  }
  return null;
}
