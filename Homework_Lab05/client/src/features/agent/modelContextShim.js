import { requestConsent } from './consentBridge.js';

/**
 * HW2: shim cho W3C WebMCP `navigator.modelContext` theo API của slide 15 và 27.
 * Chưa trình duyệt nào có sẵn API này, và `@webmcp/runtime` ở slide 31 không tồn tại trên npm.
 * - registerTool / unregisterTool: đúng tên trong slide.
 * - listTools / callTool / subscribe: phần thêm để trang /copilot giả lập agent gọi tool.
 * - callTool gọi execute(args, client); client.requestUserInteraction({ reason }) mở hộp thoại
 *   xác nhận: đồng ý thì resolve, huỷ thì reject.
 */
export function createModelContext() {
  const tools = new Map();
  const listeners = new Set();
  // listTools trả cùng một mảng tới khi danh sách đổi, để dùng được với useSyncExternalStore.
  let snapshot = [];
  const notify = () => {
    snapshot = [...tools.values()].map(({ name, description, inputSchema, readOnlyHint }) => ({
      name,
      description,
      inputSchema,
      readOnlyHint,
    }));
    listeners.forEach((fn) => fn());
  };

  return {
    registerTool(tool) {
      if (tools.has(tool.name)) throw new Error(`Tool already registered: ${tool.name}`);
      tools.set(tool.name, tool);
      notify();
    },
    unregisterTool(name) {
      if (tools.delete(name)) notify();
    },
    listTools() {
      return snapshot;
    },
    async callTool(name, args = {}) {
      const tool = tools.get(name);
      if (!tool) throw new Error(`Unknown tool: ${name}`);
      const client = {
        requestUserInteraction: ({ reason } = {}) => requestConsent({ tool: name, args, reason }),
      };
      return tool.execute(args, client);
    },
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}

/** Cài shim khi trình duyệt chưa có navigator.modelContext; có bản thật thì giữ nguyên. */
export function installModelContextShim() {
  if ('modelContext' in navigator) return navigator.modelContext;
  const modelContext = createModelContext();
  Object.defineProperty(navigator, 'modelContext', { value: modelContext, configurable: true });
  return modelContext;
}
