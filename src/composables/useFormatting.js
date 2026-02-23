export function useFormatting() {
    const formatRupiah = (amount) => {
        if (amount === null || amount === undefined) return 'Rp 0'
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount)
    }

    const formatDate = (dateStr) => {
        if (!dateStr) return '-'
        const date = new Date(dateStr)
        return new Intl.DateTimeFormat('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        }).format(date)
    }

    const getMonthName = (monthIndex) => {
        if (!monthIndex || monthIndex < 1 || monthIndex > 12) return '-'
        const date = new Date(2024, monthIndex - 1, 1)
        return new Intl.DateTimeFormat('id-ID', { month: 'long' }).format(date)
    }

    return {
        formatRupiah,
        formatDate,
        getMonthName
    }
}
