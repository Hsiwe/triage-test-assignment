export function isNonEmptyString(str) {
    const isString = !!str && typeof str === "string";
    const isNotEmpty = str.trim() !== "";

    return isString && isNotEmpty;
}

export async function fulfillWithTimeLimit(timeLimitMs, task) {
    let timeout;

    const timeoutPromise = new Promise((resolve, reject) => {
        timeout = setTimeout(() => {
            reject("Task timeout");
        }, timeLimitMs);
    });

    const response = await Promise.race([task, timeoutPromise]);
    if (timeout) {
        clearTimeout(timeout);
    }

    return response;
}
