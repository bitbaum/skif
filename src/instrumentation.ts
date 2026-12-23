export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { startCheckinTicker } = await import("./server/checkin-ticker");
    startCheckinTicker();
  }
}
