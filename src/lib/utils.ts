export function downloadBlob(blob: Blob, fileName: string): void {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.download = fileName;
    anchor.href = url;
    anchor.target = "_blank";
    anchor.click();
    URL.revokeObjectURL(url);
}

export function formatCLP(amount: number): string {
    return new Intl.NumberFormat("es-CL", {
        style: "currency",
        currency: "CLP",
    }).format(amount);
}

export function formatDate(date: Date): string {
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
}

export function parseDate(dateStr: string): Date {
    const [day, month, year] = dateStr.split("-").map(Number);
    return new Date(year, month - 1, day);
}

export function getTodayStr(): string {
    return formatDate(new Date());
}

export function isSameDay(d1: Date, d2: Date): boolean {
    return (
        d1.getDate() === d2.getDate() &&
        d1.getMonth() === d2.getMonth() &&
        d1.getFullYear() === d2.getFullYear()
    );
}

export function isThisWeek(dateStr: string): boolean {
    const date = parseDate(dateStr);
    const now = new Date();
    const dayOfWeek = now.getDay();
    const diff = dayOfWeek === 0 ? 6 : dayOfWeek - 1; // Lunes como inicio
    
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - diff);
    startOfWeek.setHours(0, 0, 0, 0);
    
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);

    return date >= startOfWeek && date <= endOfWeek;
}

export function isThisMonth(dateStr: string): boolean {
    const date = parseDate(dateStr);
    const now = new Date();
    return (
        date.getMonth() === now.getMonth() &&
        date.getFullYear() === now.getFullYear()
    );
}

export function isThisYear(dateStr: string): boolean {
    const date = parseDate(dateStr);
    const now = new Date();
    return date.getFullYear() === now.getFullYear();
}

export function isToday(dateStr: string): boolean {
    const date = parseDate(dateStr);
    const now = new Date();
    return isSameDay(date, now);
}

export function isYesterday(dateStr: string): boolean {
    const date = parseDate(dateStr);
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    return isSameDay(date, yesterday);
}

export function isLastWeek(dateStr: string): boolean {
    const date = parseDate(dateStr);
    const now = new Date();
    const dayOfWeek = now.getDay();
    const diff = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    
    const startOfThisWeek = new Date(now);
    startOfThisWeek.setDate(now.getDate() - diff);
    startOfThisWeek.setHours(0, 0, 0, 0);
    
    const startOfLastWeek = new Date(startOfThisWeek);
    startOfLastWeek.setDate(startOfThisWeek.getDate() - 7);
    
    const endOfLastWeek = new Date(startOfLastWeek);
    endOfLastWeek.setDate(startOfLastWeek.getDate() + 6);
    endOfLastWeek.setHours(23, 59, 59, 999);

    return date >= startOfLastWeek && date <= endOfLastWeek;
}

export function isLastMonth(dateStr: string): boolean {
    const date = parseDate(dateStr);
    const now = new Date();
    let lastMonth = now.getMonth() - 1;
    let year = now.getFullYear();
    if (lastMonth < 0) {
        lastMonth = 11;
        year--;
    }
    return date.getMonth() === lastMonth && date.getFullYear() === year;
}

export function isLastYear(dateStr: string): boolean {
    const date = parseDate(dateStr);
    const now = new Date();
    return date.getFullYear() === now.getFullYear() - 1;
}
