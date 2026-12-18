import { Icon } from "../Icon";

/** Screen content for the phone mockup, laid out at the device's real 390 × 830 size. */
export function RxScreen() {
  return (
    <div className="flex h-[830px] w-[390px] flex-col bg-paper text-ink">
      <div className="flex items-center justify-between px-9 pt-[18px] text-[15px] font-semibold">
        <span>9:41</span><span className="flex gap-1.5"><span className="h-3 w-5 rounded-sm bg-ink" /></span>
      </div>
      <div className="mt-9 flex items-center gap-3 px-6">
        <svg width="34" height="34" viewBox="0 0 34 34"><rect width="34" height="34" rx="7" fill="#0a6b47" /><path d="M13.5 7h7v6.5H27v7h-6.5V27h-7v-6.5H7v-7h6.5z" fill="#fff" /></svg>
        <span className="text-lg font-extrabold">Order DC-20418</span>
      </div>
      <div className="mx-5 mt-6 rounded-3xl bg-white p-5 shadow-[0_1px_0_rgba(0,0,0,.04)]">
        <p className="text-[15px] font-bold">Your prescription</p>
        <div className="mt-3 flex items-center gap-3 rounded-2xl border border-mist p-3.5 text-[15px]">
          <span className="grid size-10 place-items-center rounded-xl bg-green-wash text-green"><Icon name="upload" size={20} /></span>
          <span><b className="block">prescription.jpg</b><span className="text-sm text-ink-soft">Uploaded at checkout</span></span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 text-[15px]">
          <div className="rounded-xl bg-paper px-3.5 py-2.5"><span className="block text-xs text-ink-soft">Prescriber</span><b>Dr. K. Bello</b></div>
          <div className="rounded-xl bg-paper px-3.5 py-2.5"><span className="block text-xs text-ink-soft">Written</span><b>12 Dec</b></div>
        </div>
      </div>
      <ol className="mx-5 mt-4 grid gap-0 rounded-3xl bg-white p-5 text-[15px]">
        {[["Paid", "₦18,400 with Paystack", true], ["Pharmacist approved", "Checked against your allergies", true], ["Packing", "Leaving Gbaja, Randle soon", false]].map(([t, d, done], i) => (
          <li key={t as string} className="flex gap-3">
            <span className="flex flex-col items-center">
              <span className={`grid size-7 place-items-center rounded-full ${done ? "bg-green text-white" : "border-2 border-green bg-white"}`}>{done ? <Icon name="check" size={15} strokeWidth={3} /> : null}</span>
              {i < 2 && <span className="h-8 w-0.5 bg-green/40" />}
            </span>
            <span className="pb-3"><b className="block">{t}</b><span className="text-sm text-ink-soft">{d}</span></span>
          </li>
        ))}
      </ol>
      <div className="mx-5 mt-4 flex items-center gap-3 rounded-3xl bg-white p-5 text-[15px]">
        <span className="grid size-10 place-items-center rounded-xl bg-green-wash text-green"><Icon name="truck" size={20} /></span>
        <span><b className="block">Delivery to Surulere</b><span className="text-sm text-ink-soft">Today, 2 pm to 6 pm</span></span>
      </div>
      <div className="mt-auto px-5 pb-10">
        <div className="rounded-full bg-[#0f1412] py-4 text-center text-base font-bold text-white">Track order</div>
        <div className="mx-auto mt-5 h-1.5 w-36 rounded-full bg-ink" />
      </div>
    </div>
  );
}
