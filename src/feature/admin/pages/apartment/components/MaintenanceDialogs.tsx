import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { X, IndianRupee, ReceiptText, History } from "lucide-react";

const API = `${import.meta.env.VITE_BACKEND_URL}/api/admin/apartment-maintenance`;

const money = (value: any) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const unwrap = (response: any) =>
  response?.data?.data ?? response?.data?.result ?? response?.data ?? {};

const localMonth = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
};

const localDate = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

interface Props {
  mode: "preview" | "history";
  flatId: number;
  flatLabel: string;
  onClose: () => void;
  onPaymentSuccess: (message: string) => void;
}

export default function MaintenanceDialogs({
  mode,
  flatId,
  flatLabel,
  onClose,
  onPaymentSuccess,
}: Props) {
  const [month, setMonth] = useState(localMonth());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [bill, setBill] = useState<any>(null);
  const [payments, setPayments] = useState<any[]>([]);

  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [savingPayment, setSavingPayment] = useState(false);

  const [payment, setPayment] = useState({
    amount: "",
    payment_date: localDate(),
    payment_method: "UPI",
    transaction_reference: "",
    remarks: "",
  });

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");
      setBill(null);
      setPayments([]);

      if (mode === "preview") {
        const response = await axios.get(`${API}/preview`, {
          params: {
            flat_id: flatId,
            billing_month: month,
          },
          withCredentials: true,
        });

        const result = unwrap(response);

        // Preview may return one flat directly or a bills array.
        const previewBill =
          result?.bill ??
          result?.preview ??
          result?.bills?.find(
            (item: any) => Number(item.flat_id) === Number(flatId),
          ) ??
          result?.bills?.[0] ??
          result;

        setBill(previewBill);
      } else {
        const response = await axios.get(
          `${API}/flats/${flatId}/history`,
          {
            params: { month },
            withCredentials: true,
          },
        );

        const result = unwrap(response);
        setBill(result?.bill ?? null);
        setPayments(result?.payments ?? []);
      }
    } catch (err: any) {
      console.error("Maintenance details error:", err);
      setError(
        err?.response?.data?.message ||
          "Unable to load maintenance details.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [flatId, month, mode]);

  const totalAmount = Number(bill?.total_amount || 0);
  const paidAmount = Number(bill?.paid_amount || 0);
  const outstanding = Math.max(0, totalAmount - paidAmount);

  const canRecordPayment =
    mode === "history" &&
    bill &&
    bill.status !== "CANCELLED" &&
    outstanding > 0;

  const submitPayment = async (e: React.FormEvent) => {
    e.preventDefault();

    const amount = Number(payment.amount);

    if (!bill?.id) {
      setError("Maintenance bill ID is missing.");
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Enter a valid payment amount.");
      return;
    }

    if (amount > outstanding) {
      setError(`Amount cannot exceed outstanding ${money(outstanding)}.`);
      return;
    }

    try {
      setSavingPayment(true);
      setError("");

      await axios.post(
        `${API}/payments`,
        {
          bill_id: bill.id,
          amount,
          payment_date: payment.payment_date,
          payment_method: payment.payment_method,
          transaction_reference: payment.transaction_reference,
          remarks: payment.remarks,
        },
        { withCredentials: true },
      );

      setShowPaymentForm(false);
      setPayment({
        amount: "",
        payment_date: localDate(),
        payment_method: "UPI",
        transaction_reference: "",
        remarks: "",
      });

      await loadData();
      onPaymentSuccess("Maintenance payment recorded successfully.");
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          "Unable to record maintenance payment.",
      );
    } finally {
      setSavingPayment(false);
    }
  };

  const detailRows = useMemo(
    () => [
      ["Base Amount", bill?.base_amount],
      ["Floor Charge", bill?.floor_charge],
      ["Special Charges", bill?.special_charges],
      ["Late Fee", bill?.late_fee],
    ],
    [bill],
  );

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 sm:p-5">
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-gray-200 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
              {mode === "preview" ? (
                <ReceiptText size={21} />
              ) : (
                <History size={21} />
              )}
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                {mode === "preview"
                  ? "Maintenance Amount Details"
                  : "Maintenance Payment History"}
              </h2>
              <p className="mt-0.5 text-sm text-gray-500">{flatLabel}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* Month selector */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-3">
          <label className="text-sm font-medium text-gray-700">
            Billing Month
          </label>

          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
          />
        </div>

        {/* Content */}
        <div className="overflow-y-auto p-5">
          {loading && (
            <div className="py-12 text-center text-sm text-gray-500">
              Loading maintenance details...
            </div>
          )}

          {!loading && error && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {!loading && !error && mode === "preview" && bill && (
            <div className="space-y-4">
              <div className="rounded-xl border border-gray-200 p-4">
                <h3 className="mb-4 font-semibold text-gray-800">
                  Charge Breakdown
                </h3>

                <div className="space-y-3">
                  {detailRows.map(([label, value]) => (
                    <div
                      key={label}
                      className="flex justify-between gap-4 text-sm"
                    >
                      <span className="text-gray-600">{label}</span>
                      <span className="font-medium text-gray-900">
                        {money(value)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 border-t border-gray-200 pt-4">
                  <div className="flex justify-between text-base font-bold">
                    <span>Total Maintenance</span>
                    <span>{money(bill.total_amount)}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <SummaryCard label="Total Amount" value={money(totalAmount)} />
                <SummaryCard label="Paid Amount" value={money(paidAmount)} />
                <SummaryCard
                  label="Outstanding"
                  value={money(outstanding)}
                />
              </div>

              {bill.due_date && (
                <p className="text-sm text-gray-500">
                  Due date: {String(bill.due_date).slice(0, 10)}
                </p>
              )}
            </div>
          )}

          {!loading && !error && mode === "history" && (
            <>
              {!bill ? (
                <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 px-4 py-10 text-center">
                  <p className="font-medium text-gray-700">
                    No maintenance bill found for this month.
                  </p>
                  <p className="mt-1 text-sm text-gray-500">
                    Generate the bill for {month} to view its payment history.
                  </p>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <SummaryCard
                      label="Total Billed"
                      value={money(totalAmount)}
                    />
                    <SummaryCard
                      label="Total Paid"
                      value={money(paidAmount)}
                    />
                    <SummaryCard
                      label="Pending Amount"
                      value={money(outstanding)}
                      highlight
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-gray-800">
                        Payment Transactions
                      </h3>
                      <p className="text-xs text-gray-500">
                        {payments.length} payment record(s)
                      </p>
                    </div>

                    {canRecordPayment && (
                      <button
                        type="button"
                        onClick={() => setShowPaymentForm((v) => !v)}
                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                      >
                        {showPaymentForm ? "Cancel Payment" : "Record Payment"}
                      </button>
                    )}
                  </div>

                  {showPaymentForm && (
                    <form
                      onSubmit={submitPayment}
                      className="space-y-3 rounded-xl border border-blue-200 bg-blue-50/50 p-4"
                    >
                      <h4 className="font-semibold text-gray-800">
                        Record New Payment
                      </h4>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <FormField label="Payment Amount (₹)">
                          <input
                            type="number"
                            min="0.01"
                            max={outstanding}
                            step="0.01"
                            required
                            value={payment.amount}
                            onChange={(e) =>
                              setPayment({ ...payment, amount: e.target.value })
                            }
                            className={fieldClass}
                            placeholder={`Max ${outstanding.toFixed(2)}`}
                          />
                        </FormField>

                        <FormField label="Payment Date">
                          <input
                            type="date"
                            required
                            max={localDate()}
                            value={payment.payment_date}
                            onChange={(e) =>
                              setPayment({
                                ...payment,
                                payment_date: e.target.value,
                              })
                            }
                            className={fieldClass}
                          />
                        </FormField>

                        <FormField label="Payment Method">
                          <select
                            value={payment.payment_method}
                            onChange={(e) =>
                              setPayment({
                                ...payment,
                                payment_method: e.target.value,
                              })
                            }
                            className={fieldClass}
                          >
                            <option value="UPI">UPI</option>
                            <option value="CASH">Cash</option>
                            <option value="BANK_TRANSFER">Bank Transfer</option>
                            <option value="CHEQUE">Cheque</option>
                            <option value="CARD">Card</option>
                            <option value="OTHER">Other</option>
                          </select>
                        </FormField>

                        <FormField label="Transaction Reference">
                          <input
                            value={payment.transaction_reference}
                            onChange={(e) =>
                              setPayment({
                                ...payment,
                                transaction_reference: e.target.value,
                              })
                            }
                            className={fieldClass}
                            placeholder="Optional reference number"
                          />
                        </FormField>
                      </div>

                      <FormField label="Remarks">
                        <textarea
                          rows={2}
                          value={payment.remarks}
                          onChange={(e) =>
                            setPayment({ ...payment, remarks: e.target.value })
                          }
                          className={fieldClass}
                          placeholder="Optional remarks"
                        />
                      </FormField>

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-xs text-gray-500">
                          Outstanding: {money(outstanding)}
                        </p>

                        <button
                          type="submit"
                          disabled={savingPayment}
                          className="rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                        >
                          {savingPayment ? "Saving..." : "Save Payment"}
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="overflow-x-auto rounded-xl border border-gray-200">
                    <table className="min-w-full text-sm">
                      <thead className="bg-gray-50 text-left text-xs uppercase text-gray-500">
                        <tr>
                          <th className="px-4 py-3">Date</th>
                          <th className="px-4 py-3">Method</th>
                          <th className="px-4 py-3">Reference</th>
                          <th className="px-4 py-3 text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {payments.length === 0 ? (
                          <tr>
                            <td
                              colSpan={4}
                              className="px-4 py-8 text-center text-gray-500"
                            >
                              No payments recorded yet.
                            </td>
                          </tr>
                        ) : (
                          payments.map((item) => (
                            <tr key={item.id}>
                              <td className="whitespace-nowrap px-4 py-3">
                                {String(item.payment_date || "").slice(0, 10)}
                              </td>
                              <td className="px-4 py-3">
                                {item.payment_method || "-"}
                              </td>
                              <td className="px-4 py-3">
                                {item.transaction_reference || "-"}
                              </td>
                              <td className="whitespace-nowrap px-4 py-3 text-right font-semibold text-green-700">
                                {money(item.amount)}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  {bill.status && (
                    <p className="text-sm text-gray-500">
                      Bill status:{" "}
                      <span className="font-semibold text-gray-800">
                        {bill.status}
                      </span>
                    </p>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        <div className="flex justify-end border-t border-gray-200 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

const fieldClass =
  "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

function SummaryCard({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border p-4 ${
        highlight
          ? "border-orange-200 bg-orange-50"
          : "border-gray-200 bg-white"
      }`}
    >
      <p className="text-xs font-medium text-gray-500">{label}</p>
      <p className="mt-1 text-lg font-bold text-gray-900">{value}</p>
    </div>
  );
}

function FormField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-gray-600">
        {label}
      </span>
      {children}
    </label>
  );
}