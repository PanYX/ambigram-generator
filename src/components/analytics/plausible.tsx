// Plausible 脚本直接渲染为原生 <script>，保证标签出现在 SSR HTML 中。
// 这样 View Source 和爬虫都能看到脚本，同时 async/defer 不会阻塞页面渲染。
export function Plausible({
  domain,
  src = "https://ev.adlude.com/js/script.js",
}: {
  domain: string;
  src?: string;
}) {
  if (!domain) return null;
  return (
    <>
      {/* async={true} 会让 React 19 把它当作可提升资源处理。 */}
      <script
        id="plausible-init"
        async
        dangerouslySetInnerHTML={{
          __html: `window.plausible=window.plausible||function(){(window.plausible.q=window.plausible.q||[]).push(arguments)};`,
        }}
      />
      <script
        id="plausible-loader"
        data-domain={domain}
        src={src}
        defer
        async
      />
    </>
  );
}
