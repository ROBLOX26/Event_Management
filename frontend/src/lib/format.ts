export function formatMoney(amount: number | undefined | null): string {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2,
    }).format(amount ?? 0);
}

export function formatDateTime(iso: string | undefined | null): string {
    if (!iso) return "—";
    return new Date(iso).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

export function estimateBookingTotal(category: string, basePrice: number, seatCount: number): {
    gross: number;
    finalTotal: number;
    note: string;
} {
    const gross = basePrice * seatCount;
    if (seatCount <= 0) return { gross: 0, finalTotal: 0, note: "" };
    switch (category) {
        case "CONFERENCE":
            return seatCount >= 4
                ? { gross, finalTotal: +(gross * 0.9).toFixed(2), note: "10% group discount applied (4+ seats)" }
                : { gross, finalTotal: gross, note: "Book 4+ seats for 10% group discount" };
        case "WORKSHOP": {
            const confPart = seatCount >= 4 ? gross * 0.9 : gross;
            const kit = 150 * seatCount;
            return {
                gross,
                finalTotal: +(confPart + kit).toFixed(2),
                note: "Includes ₹150/seat lab kit & verified certificate",
            };
        }
        case "CONCERT":
            return {
                gross,
                finalTotal: +(gross * 1.05).toFixed(2),
                note: "Includes 5% venue convenience fee",
            };
        case "HACKATHON":
            return seatCount >= 3
                ? { gross, finalTotal: +(gross * 0.8).toFixed(2), note: "20% squad discount applied (3+ seats)" }
                : { gross, finalTotal: gross, note: "Book 3+ seats for 20% squad discount" };
        default:
            return { gross, finalTotal: gross, note: "" };
    }
}
