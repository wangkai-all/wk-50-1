import { useState } from "react";
import {
  Calendar,
  Clock,
  AlertTriangle,
  PartyPopper,
  Flame,
  Check,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import type { DeliverySlot } from "../../shared/types";
import { cn } from "@/lib/utils";

interface DeliverySlotPickerProps {
  slots: DeliverySlot[];
  selectedSlotId?: string;
  onSelect?: (slot: DeliverySlot) => void;
  className?: string;
}

interface DateGroup {
  date: string;
  label: string;
  weekday: string;
  slots: DeliverySlot[];
}

function formatDateInfo(dateStr: string): { label: string; weekday: string } {
  const date = new Date(dateStr);
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const isToday =
    date.toDateString() === today.toDateString();
  const isTomorrow =
    date.toDateString() === tomorrow.toDateString();

  const weekdays = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
  const weekday = weekdays[date.getDay()];
  const month = date.getMonth() + 1;
  const day = date.getDate();

  let label = `${month}月${day}日`;
  if (isToday) label = "今天";
  if (isTomorrow) label = "明天";

  return { label, weekday };
}

function groupSlotsByDate(slots: DeliverySlot[]): DateGroup[] {
  const map = new Map<string, DateGroup>();

  slots.forEach((slot) => {
    if (!map.has(slot.date)) {
      const info = formatDateInfo(slot.date);
      map.set(slot.date, {
        date: slot.date,
        label: info.label,
        weekday: info.weekday,
        slots: [],
      });
    }
    map.get(slot.date)!.slots.push(slot);
  });

  return Array.from(map.values()).sort((a, b) =>
    a.date.localeCompare(b.date)
  );
}

function getAvailabilityPercent(slot: DeliverySlot): number {
  if (slot.capacity === 0) return 100;
  return Math.round((slot.booked / slot.capacity) * 100);
}

function getAvailabilityLevel(
  slot: DeliverySlot
): "high" | "medium" | "low" | "full" {
  const percent = getAvailabilityPercent(slot);
  if (slot.booked >= slot.capacity) return "full";
  if (percent >= 80) return "low";
  if (percent >= 50) return "medium";
  return "high";
}

export default function DeliverySlotPicker({
  slots,
  selectedSlotId,
  onSelect,
  className,
}: DeliverySlotPickerProps) {
  const groupedSlots = groupSlotsByDate(slots);
  const [activeDateIndex, setActiveDateIndex] = useState(0);

  const activeGroup = groupedSlots[activeDateIndex];

  const scrollDate = (direction: "prev" | "next") => {
    if (direction === "prev" && activeDateIndex > 0) {
      setActiveDateIndex(activeDateIndex - 1);
    }
    if (direction === "next" && activeDateIndex < groupedSlots.length - 1) {
      setActiveDateIndex(activeDateIndex + 1);
    }
  };

  return (
    <div className={cn("card p-6", className)}>
      <h3 className="text-lg font-serif font-semibold text-gray-800 mb-5 flex items-center gap-2">
        <span className="w-1 h-5 bg-gradient-to-b from-rose-400 to-rose-600 rounded-full" />
        选择配送时段
      </h3>

      <div className="relative mb-6">
        <div className="flex items-center justify-between">
          <button
            onClick={() => scrollDate("prev")}
            disabled={activeDateIndex === 0}
            className={cn(
              "w-9 h-9 rounded-full flex items-center justify-center transition-all",
              activeDateIndex === 0
                ? "text-gray-300 cursor-not-allowed"
                : "text-gray-500 hover:bg-cream-100 hover:text-gray-700"
            )}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex-1 mx-3 overflow-hidden">
            <div className="flex gap-2 justify-center">
              {groupedSlots.map((group, index) => {
                const isActive = index === activeDateIndex;
                const hasFestival = group.slots.some((s) => s.isFestival);
                return (
                  <button
                    key={group.date}
                    onClick={() => setActiveDateIndex(index)}
                    className={cn(
                      "min-w-[72px] px-3 py-2.5 rounded-2xl transition-all duration-300 text-center",
                      isActive
                        ? "bg-gradient-to-br from-rose-400 to-rose-600 text-white shadow-card"
                        : "bg-cream-50 text-gray-600 hover:bg-cream-100"
                    )}
                  >
                    <div className="text-xs opacity-80">{group.weekday}</div>
                    <div className="text-sm font-semibold flex items-center justify-center gap-1">
                      {group.label}
                      {hasFestival && (
                        <PartyPopper className="w-3 h-3 text-gold-400" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            onClick={() => scrollDate("next")}
            disabled={activeDateIndex === groupedSlots.length - 1}
            className={cn(
              "w-9 h-9 rounded-full flex items-center justify-center transition-all",
              activeDateIndex === groupedSlots.length - 1
                ? "text-gray-300 cursor-not-allowed"
                : "text-gray-500 hover:bg-cream-100 hover:text-gray-700"
            )}
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {activeGroup?.slots.some((s) => s.isFestival) && (
        <div className="mb-5 p-4 bg-gradient-to-r from-gold-50 to-amber-50 border border-gold-200 rounded-2xl flex items-start gap-3">
          <div className="w-8 h-8 rounded-xl bg-gold-100 flex items-center justify-center flex-shrink-0">
            <PartyPopper className="w-4 h-4 text-gold-600" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-gold-800 mb-0.5">
              节日配送提示
            </p>
            <p className="text-xs text-gold-600 leading-relaxed">
              节日期间订单量大，建议提前下单，部分时段可能有限流。
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {activeGroup?.slots.map((slot) => {
          const level = getAvailabilityLevel(slot);
          const percent = getAvailabilityPercent(slot);
          const isSelected = selectedSlotId === slot.id;
          const isFull = level === "full";
          const isLimited = slot.isLimited;

          return (
            <button
              key={slot.id}
              onClick={() => !isFull && onSelect?.(slot)}
              disabled={isFull}
              className={cn(
                "relative p-4 rounded-2xl border-2 text-left transition-all duration-300 group",
                isFull
                  ? "bg-gray-50 border-gray-100 cursor-not-allowed opacity-60"
                  : isSelected
                  ? "bg-gradient-to-br from-rose-50 to-rose-100 border-rose-400 shadow-card"
                  : "bg-white border-cream-200 hover:border-rose-300 hover:shadow-soft"
              )}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div
                    className={cn(
                      "w-8 h-8 rounded-xl flex items-center justify-center",
                      isFull
                        ? "bg-gray-100"
                        : isSelected
                        ? "bg-rose-500"
                        : "bg-cream-100 group-hover:bg-rose-100"
                    )}
                  >
                    <Clock
                      className={cn(
                        "w-4 h-4",
                        isFull
                          ? "text-gray-400"
                          : isSelected
                          ? "text-white"
                          : "text-gray-500 group-hover:text-rose-600"
                      )}
                    />
                  </div>
                  <div>
                    <p
                      className={cn(
                        "text-base font-semibold",
                        isFull
                          ? "text-gray-400"
                          : isSelected
                          ? "text-rose-600"
                          : "text-gray-800"
                      )}
                    >
                      {slot.startTime} - {slot.endTime}
                    </p>
                    {slot.label && (
                      <p className="text-xs text-gray-400">{slot.label}</p>
                    )}
                  </div>
                </div>

                {isSelected && (
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-rose-500 to-rose-600 flex items-center justify-center shadow-soft">
                    <Check className="w-3.5 h-3.5 text-white" />
                  </div>
                )}
              </div>

              <div className="space-y-2">
                {!isFull && (
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-cream-100 rounded-full overflow-hidden">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all duration-500",
                          level === "high" && "bg-gradient-to-r from-leaf-400 to-leaf-500",
                          level === "medium" && "bg-gradient-to-r from-amber-400 to-amber-500",
                          level === "low" && "bg-gradient-to-r from-rose-400 to-rose-500"
                        )}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <span
                      className={cn(
                        "text-xs font-medium",
                        level === "high" && "text-leaf-600",
                        level === "medium" && "text-amber-600",
                        level === "low" && "text-rose-600"
                      )}
                    >
                      {level === "high" && "充足"}
                      {level === "medium" && "紧张"}
                      {level === "low" && "仅剩少量"}
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-2 flex-wrap">
                  {slot.isFestival && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-gold-50 text-gold-700 rounded-full text-xs font-medium">
                      <PartyPopper className="w-3 h-3" />
                      节日
                    </span>
                  )}
                  {isLimited && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-rose-50 text-rose-600 rounded-full text-xs font-medium">
                      <Flame className="w-3 h-3" />
                      限流
                    </span>
                  )}
                  {isFull && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-gray-100 text-gray-500 rounded-full text-xs font-medium">
                      <AlertTriangle className="w-3 h-3" />
                      已满
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {activeGroup?.slots.length === 0 && (
        <div className="py-12 text-center text-gray-400">
          <Calendar className="w-12 h-12 mx-auto mb-3 opacity-40" />
          <p>暂无可用配送时段</p>
        </div>
      )}
    </div>
  );
}
