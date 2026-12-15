export const API_URL = import.meta.env.VITE_API_URL

export async function get<T>(
  url: string,
  { signal }: { signal?: AbortSignal }
) {
  const response = await fetch(url, { signal })

  if (response.status === 404) {
    throw new Error("404 Not Found")
  }

  if (!response.ok) {
    throw new Error("Server error. Try again later")
  }

  return response.json() as Promise<T>
}
