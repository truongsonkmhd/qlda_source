export const numberToVietnameseText = (number: number): string => {
    if (number < 0) return "Số âm không hợp lệ"

    const units = ["", "nghìn", "triệu", "tỷ"]
    const numbers = [
        "không", "một", "hai", "ba", "bốn",
        "năm", "sáu", "bảy", "tám", "chín"
    ]
    const readThreeDigits = (num: number, isFirst: boolean): string => {
        let result = ""
        const hundred = Math.floor(num / 100)
        const ten = Math.floor((num % 100) / 10)
        const one = num % 10

        if (hundred > 0) {
            result += numbers[hundred] + " trăm"
            if (ten > 0 || one > 0) result += " "
        }

        if (ten === 0 && one > 0 && hundred > 0) {
            result += "lẻ " + numbers[one]
        } else if (ten === 1) {
            result += "mười"
            if (one > 0) result += " " + numbers[one]
        } else if (ten > 1) {
            result += numbers[ten] + " mươi"
            if (one > 0) result += " " + numbers[one]
        } else if (one > 0) {
            result += numbers[one]
        }

        return result
    }

    if (number === 0) return "không"

    let result = ""
    let num = number
    let unitIndex = 0

    while (num > 0) {
        const threeDigits = num % 1000
        if (threeDigits > 0) {
            const threeDigitText = readThreeDigits(threeDigits, unitIndex === 0)
            if (threeDigitText) {
                result = threeDigitText + (units[unitIndex] ? " " + units[unitIndex] : "") + (result ? " " + result : "")
            }
        }
        num = Math.floor(num / 1000)
        unitIndex++
    }

    // Capitalize first letter and add period
    result = result.trim()
    return result.charAt(0).toUpperCase() + result.slice(1) + "."
}
