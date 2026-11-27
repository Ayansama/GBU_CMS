import { Menu } from "@base-ui/react/menu"
import { CheckIcon, ChevronDownIcon, ChevronRightIcon } from "lucide-react"
import { cn } from "cn"
import {
  controlItemClass,
  controlItemTextClass,
  controlPanelClass,
  controlPanelMotionClass,
  controlTriggerClass,
  controlValueClass,
} from "./control-styles"

export interface CategoryGroup {
  name: string
  subcategories: string[]
}

export interface CategoryValue {
  category: string
  subcategory: string
}

interface CategorySelectProps {
  groups: CategoryGroup[]
  value: CategoryValue | null
  onChange: (category: string, subcategory: string) => void
  placeholder?: string
  id?: string
  className?: string
  ariaLabel?: string
}

/**
 * Parent/child category picker.
 *
 * Departments are the main menu; subcategories open in a secondary menu. The
 * menu is portaled, so it can never be clipped by the form card, and it uses
 * Base UI's menu keyboard model (arrows, Enter/Space, Escape, Tab, typeahead).
 * Submenus open on hover on desktop and on click/tap on touch devices.
 */
export function CategorySelect({
  groups,
  value,
  onChange,
  placeholder = "Select category",
  id,
  className,
  ariaLabel = "Complaint category",
}: CategorySelectProps) {
  const hasValue = Boolean(value?.category && value?.subcategory)

  return (
    <Menu.Root>
      <Menu.Trigger
        id={id}
        aria-label={ariaLabel}
        className={cn(controlTriggerClass, className)}
      >
        <span className={cn(controlValueClass, !hasValue && "text-slate-400")}>
          {hasValue ? `${value!.category} — ${value!.subcategory}` : placeholder}
        </span>
        <ChevronDownIcon className="pointer-events-none size-4 shrink-0 text-slate-400 transition-transform duration-200 group-data-[popup-open]:rotate-180" />
      </Menu.Trigger>

      <Menu.Portal>
        <Menu.Positioner
          side="bottom"
          align="start"
          sideOffset={6}
          collisionPadding={8}
          className="z-50 outline-none"
        >
          <Menu.Popup
            className={cn(
              controlPanelClass,
              controlPanelMotionClass,
              "min-w-[var(--anchor-width)]",
            )}
          >
            {groups.map((group) => {
              const groupSelected = value?.category === group.name

              return (
                <Menu.SubmenuRoot key={group.name}>
                  <Menu.SubmenuTrigger
                    className={cn(
                      controlItemClass,
                      "group justify-between",
                      groupSelected && "font-medium text-slate-900",
                    )}
                  >
                    <span className={controlItemTextClass}>{group.name}</span>
                    <span className="flex shrink-0 items-center gap-1.5">
                      {groupSelected && <CheckIcon className="size-4 text-blue-700" />}
                      <ChevronRightIcon className="size-4 text-slate-400 transition-transform duration-200 group-data-[popup-open]:rotate-90" />
                    </span>
                  </Menu.SubmenuTrigger>

                  <Menu.Portal>
                    <Menu.Positioner
                      side="right"
                      align="start"
                      sideOffset={6}
                      collisionPadding={8}
                      className="z-50 outline-none"
                    >
                      <Menu.Popup
                        className={cn(
                          controlPanelClass,
                          controlPanelMotionClass,
                          "min-w-[14rem]",
                        )}
                      >
                        {group.subcategories.map((subcategory) => {
                          const selected =
                            value?.category === group.name &&
                            value?.subcategory === subcategory

                          return (
                            <Menu.Item
                              key={subcategory}
                              onClick={() => onChange(group.name, subcategory)}
                              className={cn(
                                controlItemClass,
                                selected &&
                                  "bg-blue-50 font-medium text-blue-900 data-[highlighted]:bg-blue-100",
                              )}
                            >
                              <span className={controlItemTextClass}>{subcategory}</span>
                              {selected && <CheckIcon className="size-4 shrink-0" />}
                            </Menu.Item>
                          )
                        })}
                      </Menu.Popup>
                    </Menu.Positioner>
                  </Menu.Portal>
                </Menu.SubmenuRoot>
              )
            })}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}
