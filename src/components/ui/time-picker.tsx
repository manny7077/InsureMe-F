"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Clock } from "lucide-react"
import { cn } from "@/lib/utils"

interface TimePickerProps {
  value?: string
  onChange?: (time: string) => void
  placeholder?: string
  className?: string
  id?: string
}

export function TimePicker({ value, onChange, placeholder = "Select time", className, id }: TimePickerProps) {
  const [isOpen, setIsOpen] = React.useState(false)

  // Set current time as default when component mounts
  React.useEffect(() => {
    if (!value && onChange) {
      const now = new Date()
      const currentHour = now.getHours().toString().padStart(2, "0")
      const currentMinute = now.getMinutes().toString().padStart(2, "0")
      onChange(`${currentHour}:${currentMinute}`)
    }
  }, [value, onChange])

  // Generate hours (00-23) and minutes (00-59)
  const hours = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, "0"))
  const minutes = Array.from({ length: 60 }, (_, i) => i.toString().padStart(2, "0"))

  const [selectedHour, selectedMinute] = value ? value.split(":") : ["12", "00"]

  const handleHourChange = (hour: string) => {
    onChange?.(`${hour}:${selectedMinute}`)
  }

  const handleMinuteChange = (minute: string) => {
    onChange?.(`${selectedHour}:${minute}`)
  }

  const formatDisplayTime = (timeValue: string) => {
    if (!timeValue) return null
    const [hour, minute] = timeValue.split(":")
    const hourNum = Number.parseInt(hour)
    const ampm = hourNum >= 12 ? "PM" : "AM"
    const displayHour = hourNum === 0 ? 12 : hourNum > 12 ? hourNum - 12 : hourNum
    return `${displayHour}:${minute} ${ampm}`
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          variant="outline"
          className={cn(
            "w-full justify-start text-left font-normal h-10 bg-transparent",
            !value && "text-muted-foreground",
            className,
          )}
        >
          <Clock className="mr-2 h-4 w-4" />
          {value ? formatDisplayTime(value) : placeholder}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-0" align="start">
        <div className="p-4">
          <div className="text-sm font-medium mb-4 text-center">Select Time</div>
          <div className="flex items-center justify-center space-x-4">
            {/* Hours Column */}
            <div className="flex flex-col items-center">
              <div className="text-xs font-medium text-muted-foreground mb-2">Hour</div>
              <div className="h-32 w-16 overflow-y-auto border rounded-md bg-background">
                <div className="py-1">
                  {hours.map((hour) => (
                    <button
                      key={hour}
                      type="button"
                      className={cn(
                        "w-full px-2 py-1 text-sm hover:bg-gray-100 transition-colors",
                        selectedHour === hour && "bg-primary text-primary-foreground hover:bg-primary/90",
                      )}
                      onClick={() => handleHourChange(hour)}
                    >
                      {hour}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Separator */}
            <div className="text-2xl font-bold text-muted-foreground mt-6">:</div>

            {/* Minutes Column */}
            <div className="flex flex-col items-center">
              <div className="text-xs font-medium text-muted-foreground mb-2">Minute</div>
              <div className="h-32 w-16 overflow-y-auto border rounded-md bg-background">
                <div className="py-1">
                  {minutes.map((minute) => (
                    <button
                      key={minute}
                      type="button"
                      className={cn(
                        "w-full px-2 py-1 text-sm hover:bg-gray-100 transition-colors",
                        selectedMinute === minute && "bg-primary text-primary-foreground hover:bg-primary/90",
                      )}
                      onClick={() => handleMinuteChange(minute)}
                    >
                      {minute}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Current Selection Display */}
          <div className="mt-4 text-center">
            <div className="text-lg font-medium">{value ? formatDisplayTime(value) : "No time selected"}</div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-between mt-4 space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const now = new Date()
                const currentHour = now.getHours().toString().padStart(2, "0")
                const currentMinute = now.getMinutes().toString().padStart(2, "0")
                onChange?.(`${currentHour}:${currentMinute}`)
              }}
            >
              Now
            </Button>
            <Button size="sm" onClick={() => setIsOpen(false)}>
              Done
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
