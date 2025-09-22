import * as React from "react"
import { CalendarIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

export function DatePickerWithRange({
  className,
  value,
  onChange,
}) {
  const [startDate, setStartDate] = React.useState(value?.from ? value.from.toISOString().split('T')[0] : '')
  const [endDate, setEndDate] = React.useState(value?.to ? value.to.toISOString().split('T')[0] : '')

  const handleStartDateChange = (e) => {
    const newStartDate = e.target.value ? new Date(e.target.value) : null
    setStartDate(e.target.value)
    onChange?.({
      from: newStartDate,
      to: endDate ? new Date(endDate) : null
    })
  }

  const handleEndDateChange = (e) => {
    const newEndDate = e.target.value ? new Date(e.target.value) : null
    setEndDate(e.target.value)
    onChange?.({
      from: startDate ? new Date(startDate) : null,
      to: newEndDate
    })
  }

  const formatDateRange = () => {
    if (value?.from && value?.to) {
      return `${value.from.toLocaleDateString()} - ${value.to.toLocaleDateString()}`
    } else if (value?.from) {
      return `${value.from.toLocaleDateString()} - `
    }
    return "Pick a date range"
  }

  return (
    <div className={cn("grid gap-2", className)}>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            id="date"
            variant={"outline"}
            className={cn(
              "w-[300px] justify-start text-left font-normal",
              !value && "text-muted-foreground"
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {formatDateRange()}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-3" align="start">
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium">Start Date</label>
              <Input
                type="date"
                value={startDate}
                onChange={handleStartDateChange}
              />
            </div>
            <div>
              <label className="text-sm font-medium">End Date</label>
              <Input
                type="date"
                value={endDate}
                onChange={handleEndDateChange}
              />
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}