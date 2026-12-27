"use client";

import React, { useEffect, useRef, useState } from "react";
import { FormModal } from "./Modal";
import { ButtonGreenBorder } from "./Button/button";

interface LongTextDetailProps {
  value?: string | null;
  title: string;
  emptyValue?: string;
  actionLabel?: string;
  inlineActionLabel?: string;
  onAction?: () => void;
  actionDisabled?: boolean;
}

export default function LongTextDetail({
  value,
  title,
  emptyValue = "-",
  actionLabel,
  inlineActionLabel,
  onAction,
  actionDisabled = false,
}: LongTextDetailProps) {
  const text = value?.trim() || "";
  const textRef = useRef<HTMLSpanElement>(null);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const element = textRef.current;
    if (!element || !text) {
      setIsOverflowing(false);
      return;
    }

    const checkOverflow = () => {
      setIsOverflowing(element.scrollHeight > element.clientHeight + 1);
    };

    checkOverflow();
    const resizeObserver = new ResizeObserver(checkOverflow);
    resizeObserver.observe(element);
    return () => resizeObserver.disconnect();
  }, [text]);

  return (
    <>
      <div className="flex flex-col items-center gap-1">
        <span ref={textRef} className="line-clamp-3 whitespace-pre-line break-words">
          {text || emptyValue}
        </span>
        {isOverflowing && (
          <ButtonGreenBorder
            type="button"
            className="w-full max-w-[120px] text-xs py-0.5"
            onClick={() => setIsOpen(true)}
          >
            Detail
          </ButtonGreenBorder>
        )}
        {!isOverflowing && (inlineActionLabel || actionLabel) && onAction && (
          <ButtonGreenBorder
            type="button"
            className="w-full max-w-[120px] text-xs py-0.5"
            onClick={onAction}
            disabled={actionDisabled}
          >
            {inlineActionLabel || actionLabel}
          </ButtonGreenBorder>
        )}
      </div>
      <FormModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title={title}
        maxWidthClass="max-w-4xl"
        headerAction={
          isOverflowing && actionLabel && onAction ? (
            <ButtonGreenBorder
              type="button"
              className="shrink-0 text-xl py-1 px-3"
              onClick={() => {
                setIsOpen(false);
                onAction();
              }}
              disabled={actionDisabled}
            >
              {actionLabel}
            </ButtonGreenBorder>
          ) : undefined
        }
      >
        <div className="max-h-[60vh] overflow-y-auto whitespace-pre-line break-words text-left">
          {text || emptyValue}
        </div>
      </FormModal>
    </>
  );
}
