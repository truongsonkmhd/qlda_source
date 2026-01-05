import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Button } from "@/components/ui/button"
import { CalendarIcon, ChevronLeft, ChevronRight } from "lucide-react"
import { format } from "date-fns"
import { vi } from "date-fns/locale"
import { useState } from "react"

const months = [
    "Tháng 1",
    "Tháng 2",
    "Tháng 3",
    "Tháng 4",
    "Tháng 5",
    "Tháng 6",
    "Tháng 7",
    "Tháng 8",
    "Tháng 9",
    "Tháng 10",
    "Tháng 11",
    "Tháng 12",
]

export function MonthYearPicker({
    value,
    onChange,
}: {
    value?: string
    onChange: (val: string) => void
}) {
    const [date, setDate] = useState<Date>(
        value ? new Date(value + "-01") : new Date()
    )
    const [open, setOpen] = useState(false)

    const handleSelect = (monthIndex: number) => {
        const newDate = new Date(date.getFullYear(), monthIndex, 1)
        setDate(newDate)
        onChange(format(newDate, "yyyy-MM"))
        setOpen(false)
    }

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    className="justify-start w-[200px] text-left font-normal"
                >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, "yyyy-MM", { locale: vi }) : <span>Chọn tháng</span>}
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[280px] p-4">
                {/* header chọn năm */}
                <div className="flex items-center justify-between mb-4">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() =>
                            setDate(new Date(date.getFullYear() - 1, date.getMonth(), 1))
                        }
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <span className="font-medium">{date.getFullYear()}</span>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() =>
                            setDate(new Date(date.getFullYear() + 1, date.getMonth(), 1))
                        }
                    >
                        <ChevronRight className="h-4 w-4" />
                    </Button>
                </div>

                {/* grid tháng */}
                <div className="grid grid-cols-3 gap-2">
                    {months.map((m, i) => (
                        <Button
                            key={m}
                            variant={i === date.getMonth() ? "default" : "outline"}
                            className="w-full"
                            onClick={() => handleSelect(i)}
                        >
                            {m}
                        </Button>
                    ))}
                </div>
            </PopoverContent>
        </Popover>
    )
}
