"use client";

import { Button, Input, message } from "antd";
import { Check, Slash } from "lucide-react";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useCart } from "@/app/(storefront)/_components/Providers/CartProvider";
import styles from "./index.module.css";

export function VoucherInput() {
  const cart = useCart();
  const [code, setCode] = useState("");
  const [messageApi, contextHolder] = message.useMessage();

  const validateMutation = useMutation({
    mutationFn: async (voucherCode: string) => {
      const result = await api.vouchers.validate(voucherCode, cart.subtotal);

      if (!result.valid) {
        throw new Error(result.message ?? "Invalid voucher");
      }

      return result;
    },
    onSuccess: (result) => {
      cart.applyVoucher(code.toUpperCase(), result.discount);
      messageApi.success(`Voucher applied: ${formatMoney(result.discount)} off`);
      setCode("");
    },
    onError: (error: unknown) => {
      const errorMessage =
        error && typeof error === "object" && "message" in error
          ? String((error as { message?: unknown }).message)
          : "Invalid voucher code";

      messageApi.error(errorMessage);
    },
  });

  const handleApply = () => {
    if (!code.trim()) {
      messageApi.error("Enter a voucher code");
      return;
    }

    validateMutation.mutate(code.trim());
  };

  const handleRemove = () => {
    cart.removeVoucher();
    messageApi.info("Voucher removed");
  };

  if (cart.appliedVoucher) {
    return (
      <div className={styles.applied}>
        {contextHolder}
        <div className={styles.voucherInfo}>
          <Check size={16} className={styles.check} />
          <span className={styles.code}>{cart.appliedVoucher.code}</span>
          <span className={styles.discount}>
            -{formatMoney(cart.appliedVoucher.discount)}
          </span>
        </div>
        <Button type="text" size="small" onClick={handleRemove}>
          <Slash size={14} />
        </Button>
      </div>
    );
  }

  return (
    <div className={styles.input}>
      {contextHolder}
      <Input
        placeholder="Voucher code"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        onPressEnter={handleApply}
        disabled={validateMutation.isPending}
        size="large"
      />
      <Button
        onClick={handleApply}
        loading={validateMutation.isPending}
        disabled={!code.trim()}
        size="large"
      >
        Apply
      </Button>
    </div>
  );
}

function formatMoney(value: number): string {
  return new Intl.NumberFormat("en-MY", {
    style: "currency",
    currency: "MYR",
  }).format(value);
}