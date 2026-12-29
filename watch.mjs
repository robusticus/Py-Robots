// Count played frames only. Seeking moves the playhead without adding time.
export function watchCounter() {
    let watched = 0,
        reported = false
    return (before, after, end, visible) => {
        if (before === 0) {
            watched = 0
            reported = false
        }
        if (!visible || after <= before || reported) return false
        watched += after - before
        if (after === end && watched >= end * 0.9) {
            reported = true
            return true
        }
        return false
    }
}
export function shouldPrompt(count, donated) {
    return !donated && count > 0 && count % 3 === 0
}
export const PROMPT_MS = 15000
export function remainingSeconds(start, now) {
    return Math.max(0, Math.ceil((start + PROMPT_MS - now) / 1000))
}
