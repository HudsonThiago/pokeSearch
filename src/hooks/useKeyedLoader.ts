import { useCallback, useEffect, useState } from 'react'

type Result<T> = { key: string; status: 'success'; data: T } | { key: string; status: 'error' }

/**
 * Carrega os dados de uma página de detalhe e recarrega quando a chave (ex.: o nome na
 * URL) muda. Resultados de uma chave antiga são descartados. Passe uma função estável
 * (declarada fora do componente), senão a página recarrega a cada render.
 */
export function useKeyedLoader<T>(key: string, load: (key: string) => Promise<T>) {
  const [result, setResult] = useState<Result<T> | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let isCurrent = true

    load(key)
      .then((data) => isCurrent && setResult({ key, status: 'success', data }))
      .catch(() => isCurrent && setResult({ key, status: 'error' }))

    return () => {
      isCurrent = false
    }
  }, [key, attempt, load])

  const retry = useCallback(() => {
    setResult(null)
    setAttempt((current) => current + 1)
  }, [])

  // Enquanto a nova chave não carrega, o resultado anterior não vale.
  const current = result?.key === key ? result : null

  return {
    data: current?.status === 'success' ? current.data : null,
    isLoading: current === null,
    hasError: current?.status === 'error',
    retry,
  }
}
