"use client";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-lg rounded-xl border border-red-200 bg-white p-6 text-center">
      <h2 className="text-lg font-semibold text-slate-900">
        Não foi possível carregar os dados
      </h2>
      <p className="mt-2 text-sm text-slate-600">
        {error.message || "Ocorreu um erro inesperado ao consultar o banco de dados."}
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
      >
        Tentar novamente
      </button>
    </div>
  );
}
