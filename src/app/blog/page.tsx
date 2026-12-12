export const dynamic = 'force-static';

// Local dev stand-in for the 301 in public/_redirects, which next dev ignores.
// Production redirects before this page is served.
export default function RedirectToPage1() {
  return (
    <div style={{ display: 'none' }}>
      <meta httpEquiv="refresh" content="0; url=/blog/page/1" />
    </div>
  );
}
