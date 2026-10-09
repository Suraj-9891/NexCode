import React, { useMemo } from 'react';
import { FiGlobe } from 'react-icons/fi';

function Preview({ tree }) {
  const srcDoc = useMemo(() => {
    let html = "";
    let css = "";
    let js = "";

    const walk = (items = []) => {
      for (const item of items) {
        if (item.type === "file") {
          if (item.name === "index.html") html = item.content || "";
          if (item.name.endsWith(".css") || item.name.endsWith("css")) css = item.content || "";
          if (item.name.endsWith(".js") || item.name.endsWith("js")) js = item.content || "";
        }
        if (item.children?.length) walk(item.children);
      }
    };

    walk(tree);

    if (!html) {
      return `
        <!DOCTYPE html>
        <html>
          <body style="
            margin: 0;
            background: #0d0d12;
            color: #94a3b8;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            display: flex;
            align-items: center;
            justify-content: center;
            height: 100vh;
            text-align: center;
          ">
            <div style="padding: 24px;">
              <div style="
                width: 48px;
                height: 48px;
                margin: 0 auto 16px;
                background: rgba(99, 102, 241, 0.1);
                color: #818cf8;
                border-radius: 12px;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 20px;
              ">🌐</div>
              <h3 style="margin: 0 0 8px; color: #f8fafc; font-size: 16px; font-weight: 600;">No index.html Detected</h3>
              <p style="margin: 0; font-size: 13px; color: #64748b; max-width: 280px; line-height: 1.5;">
                Create an index.html file in your project or ask the AI Agent to build a web interface.
              </p>
            </div>
          </body>
        </html>
      `;
    }

    if (css) {
      html = html.includes("</head>")
        ? html.replace("</head>", `<style>${css}</style></head>`)
        : `<style>${css}</style>${html}`;
    }

    if (js) {
      const script = `<script>\n${js}\n<\/script>`;
      html = html.includes("</body>")
        ? html.replace("</body>", `${script}</body>`)
        : html + script;
    }

    return html;
  }, [tree]);

  return (
    <div className="flex h-full w-full flex-col bg-white dark:bg-[#09090d]">
      {/* Mock Browser URL Bar */}
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-white/[0.08] bg-[#0c0c10] px-4">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[11px] font-semibold tracking-wide text-zinc-300">Live Preview</span>
        </div>

        <div className="flex items-center gap-1.5 rounded-md bg-white/[0.04] px-3 py-1 text-[11px] text-zinc-400 font-mono border border-white/5">
          <FiGlobe className="text-xs text-indigo-400" />
          <span>localhost:3000</span>
        </div>
      </div>

      {/* Sandboxed Iframe Container */}
      <div className="min-h-0 flex-1 bg-white">
        <iframe
          title="Project Preview"
          srcDoc={srcDoc}
          sandbox="allow-scripts allow-forms allow-modals"
          className="h-full w-full border-0"
        />
      </div>
    </div>
  );
}

export default Preview;
