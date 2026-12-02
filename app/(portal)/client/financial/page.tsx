"use client";

import { FormEvent, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import services from "@/services";
import useUser from "@/hooks/useUser";
import LoadingIcon from "@/components/LoadingIcon/LoadingIcon";

function rows(payload: any) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.content)) return payload.content;
  return [];
}

const networks = [
  { value: "MTN", label: "MTN Mobile Money" },
  { value: "VOD", label: "Telecel Cash" },
  { value: "AIR", label: "AirtelTigo Money" },
];

export default function ClientFinancialPage() {
  const { user } = useUser();
  const { data: billsPayload, isLoading: billsLoading } = useQuery({
    queryKey: ["client bills"],
    queryFn: services.getAllBills(0, 20, "ALL"),
  });
  const { data: invoicesPayload, isLoading: invoicesLoading } = useQuery({
    queryKey: ["client invoices"],
    queryFn: services.getAllInvoices(0, 20, "ALL"),
  });

  const bills = useMemo(() => rows(billsPayload), [billsPayload]);
  const invoices = useMemo(() => rows(invoicesPayload), [invoicesPayload]);

  const [billId, setBillId] = useState("");
  const [method, setMethod] = useState<"MOBILE_MONEY" | "CREDIT_DEBIT_CARD">(
    "MOBILE_MONEY"
  );
  const [network, setNetwork] = useState("MTN");
  const [phone, setPhone] = useState("");
  const [paying, setPaying] = useState(false);

  const selected = bills.find((bill: any) => String(bill.id) === billId);

  const pay = async (event: FormEvent) => {
    event.preventDefault();
    if (!selected) {
      toast.error("Select a bill to pay");
      return;
    }
    if (method === "MOBILE_MONEY" && phone.trim().length < 9) {
      toast.error("Enter the mobile money number");
      return;
    }
    setPaying(true);
    try {
      const res = await services.submitPaymentRequest({
        billId: selected.id,
        paymentMethod: method,
        status: "PENDING",
        network: method === "CREDIT_DEBIT_CARD" ? "VIS" : network,
        serviceName: selected.serviceName ?? selected.name ?? "Service",
        customerEmail: user?.email,
        customerName: [user?.firstName ?? user?.first_name, user?.lastName ?? user?.last_name]
          .filter(Boolean)
          .join(" "),
        phoneNumber: phone,
      });
      const data = res?.data;
      if (data?.status === "FAILED") {
        toast.error(data?.responseDescription || "Payment was not completed");
      } else {
        toast.success(data?.responseDescription || "Payment submitted");
      }
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
          error?.response?.data?.detail ||
          "Payment could not be started"
      );
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="px-5 py-6 pb-16 sm:px-8">
      <h1 className="text-xl font-semibold text-slate-900">Financial services</h1>
      <p className="mt-1 max-w-2xl text-sm text-slate-500">
        Review bills and invoices, then pay with Mobile Money or card.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="rounded-xl border border-slate-200 bg-white">
          <h2 className="border-b border-slate-200 px-4 py-3 text-sm font-semibold">
            Bills
          </h2>
          {billsLoading ? (
            <div className="p-6">
              <LoadingIcon />
            </div>
          ) : bills.length === 0 ? (
            <p className="px-4 py-8 text-sm text-slate-500">No bills on this account.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {bills.map((bill: any) => (
                <li key={bill.id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      {bill.serviceName || bill.name || `Bill ${bill.id}`}
                    </p>
                    <p className="text-xs text-slate-500">
                      {bill.amount != null ? `GHS ${bill.amount}` : "Amount on invoice"}
                      {bill.status ? ` · ${bill.status}` : ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setBillId(String(bill.id))}
                    className="rounded-full bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    Pay
                  </button>
                </li>
              ))}
            </ul>
          )}

          <h2 className="border-y border-slate-200 px-4 py-3 text-sm font-semibold">
            Invoices
          </h2>
          {invoicesLoading ? (
            <div className="p-6">
              <LoadingIcon />
            </div>
          ) : invoices.length === 0 ? (
            <p className="px-4 py-8 text-sm text-slate-500">No invoices yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {invoices.map((invoice: any) => (
                <li key={invoice.id} className="px-4 py-3 text-sm">
                  <p className="font-medium text-slate-900">
                    {invoice.invoiceNumber || invoice.invoice_number || `Invoice ${invoice.id}`}
                  </p>
                  <p className="text-xs text-slate-500">
                    {invoice.customerName || invoice.customer_name || ""}
                    {invoice.amount != null ? ` · GHS ${invoice.amount}` : ""}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <form
          onSubmit={pay}
          className="h-fit rounded-xl border border-slate-200 bg-white p-4"
        >
          <h2 className="text-sm font-semibold text-slate-900">Checkout</h2>
          <p className="mt-1 text-xs text-slate-500">
            {selected
              ? `Paying ${selected.serviceName || selected.name || "selected bill"}`
              : "Choose a bill, then pay with Mobile Money or card."}
          </p>

          <label className="mt-4 block text-xs font-medium text-slate-600">
            Payment method
            <select
              value={method}
              onChange={(event) =>
                setMethod(event.target.value as "MOBILE_MONEY" | "CREDIT_DEBIT_CARD")
              }
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="MOBILE_MONEY">Mobile Money</option>
              <option value="CREDIT_DEBIT_CARD">Card</option>
            </select>
          </label>

          {method === "MOBILE_MONEY" && (
            <label className="mt-3 block text-xs font-medium text-slate-600">
              Network
              <select
                value={network}
                onChange={(event) => setNetwork(event.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              >
                {networks.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>
          )}

          <label className="mt-3 block text-xs font-medium text-slate-600">
            {method === "MOBILE_MONEY" ? "Mobile money number" : "Phone number"}
            <input
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              inputMode="tel"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              placeholder="0240000000"
            />
          </label>

          <button
            type="submit"
            disabled={paying || !selected}
            className="mt-4 w-full rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
          >
            {paying ? "Submitting…" : "Pay now"}
          </button>
        </form>
      </div>
    </div>
  );
}
