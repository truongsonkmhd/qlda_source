import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
} from "@/components/ui/command"
import { ChevronsUpDown, Check } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import React from "react"

type Option = { id: string; name: string };
type GroupOption = { id: string; name: string; tasks: Option[] };

export function SearchableSelectGrouped({
    value,
    onChange,
    groups,
    placeholder = "Chọn...",
}: {
    value?: string;
    onChange: (v: string) => void;
    groups: GroupOption[];
    placeholder?: string;
}) {
    const [open, setOpen] = React.useState(false);

    const selectedLabel = React.useMemo(() => {
        if (!value) return undefined;

        try {
            const parsed = JSON.parse(value) as { phase: string; task: string };
            return `${parsed.phase} - ${parsed.task}`;
        } catch {
            return undefined;
        }
    }, [value]);


    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className="w-full justify-between text-left truncate"
                >
                    <span className="truncate">{selectedLabel || placeholder}</span>
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>

            </PopoverTrigger>
            <PopoverContent
                className="w-[1020px] p-0"
                side="bottom"
                align="start"
                avoidCollisions={false}
            >
                <Command>
                    <CommandInput placeholder={`Tìm ${placeholder.toLowerCase()}...`} />
                    <CommandEmpty>Không tìm thấy</CommandEmpty>

                    {/* Đây mới là phần scrollable */}
                    <div className="max-h-64 overflow-y-auto overscroll-contain">
                        {groups.map((g) => (
                            <CommandGroup key={g.id} heading={g.name}>
                                {g.tasks.map((opt) => (
                                    <CommandItem
                                        key={opt.id}
                                        value={JSON.stringify({ phase: g.name, task: opt.name })}
                                        onSelect={(val) => {
                                            onChange(val);
                                            setOpen(false);
                                        }}
                                    >
                                        <Check
                                            className={cn(
                                                "mr-2 h-4 w-4",
                                                value === JSON.stringify({ phase: g.name, task: opt.name })
                                                    ? "opacity-100"
                                                    : "opacity-0"
                                            )}
                                        />
                                        {opt.name}
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                        ))}
                    </div>
                </Command>
            </PopoverContent>

        </Popover>
    );
}