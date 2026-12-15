import { Sidebar } from "@/components/Sidebar";
import { isDemo } from "@/lib/demo/mode";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <Sidebar />
      <main className="min-w-0 flex-1 p-6 md:p-8">
        {isDemo && (
          <p className="mx-auto mb-6 max-w-6xl rounded-lg bg-[#e3ecfb] px-4 py-2.5 text-[13px] text-[#24477a]">
            <strong>Modo demonstração:</strong> dados fictícios em memória, que voltam ao início quando reinicias o servidor.
          </p>
        )}
        <div className="mx-auto flex max-w-6xl flex-col gap-6">{children}</div>
      </main>
    </div>
  );
}
