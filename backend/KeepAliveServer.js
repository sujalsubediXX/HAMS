
export const keepServerAlive = async () => {
  try {
    const API_PUBLIC_URL = process.env.API_PUBLIC_URL?.replace(/\/+$/, "");

    if (!API_PUBLIC_URL) {
      throw new Error("API_PUBLIC_URL environment variable is not defined");
    }

    const response = await fetch(`${API_PUBLIC_URL}/health`, {
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }

    const data = await response.json();

    console.log("[Keep Alive] Server is active:", data);

  } catch (error) {
    console.error("[Keep Alive] Error:", error.message);
  }
};
