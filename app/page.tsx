import { Dashboard } from "@/app/Dashboard";
import { getMembers } from "@/lib/finance";
import { getSupabaseAdmin, hasServerSupabaseConfig } from "@/lib/supabaseServer";

export const dynamic = "force-dynamic";

type Props = { searchParams?: Promise<{ month?: string; view?: string }> };
type LossRow = { member_id: number; loss_count: number; locked_count: number; paid_count: number };
type MonthlyTotalRow = { month: string; member_fund: number; pig: number; expense: number };
type FundRow = { member_id: number; amount: number; description: string | null; period_month: string | null; paid_date: string | null };
type StatusRow = { member_id: number; status: string; start_date: string; end_date: string | null };

function today() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const part = (type: string) => parts.find((item) => item.type === type)?.value || "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

function validMonth(raw?: string) {
  if (raw && /^\d{4}-(0[1-9]|1[0-2])$/.test(raw)) return raw;
  return today().slice(0, 7);
}

// Ô thành viên có viền cam khi đã đóng quỹ của kỳ này. Giữ nguyên cho tới khi đổi.
const HIGHLIGHT_FUND_PERIOD = "2026-12";


export default async function Home({ searchParams }: Props) {
  const params = (await searchParams) || {};
  const date = today();
  const month = validMonth(params.month);
  const view = params.view === "monthly" ? "monthly" : "total";
  const members = await getMembers();
  if (!hasServerSupabaseConfig) {
    return <main><div className="config-warning">Thiếu cấu hình SUPABASE_URL hoặc SUPABASE_SERVICE_ROLE_KEY.</div></main>;
  }
  const supabase = getSupabaseAdmin();
  const [lossResult, totalsResult, pigResult, fundResult, statusResult] = await Promise.all([
    supabase.from("daily_member_losses").select("member_id,loss_count,locked_count,paid_count").eq("loss_date", date),
    supabase.from("dashboard_monthly_totals").select("month,member_fund,pig,expense").lte("month", `${month}-01`).order("month", { ascending: true }),
    supabase.from("pig_ledger").select("member_id,amount"),
    supabase.from("fund_contributions").select("member_id,amount,description,period_month,paid_date").eq("contribution_type", "member_fund"),
    supabase.from("member_status_periods").select("member_id,status,start_date,end_date"),
  ]);
  for (const result of [lossResult, totalsResult, pigResult, fundResult, statusResult]) if (result.error) {
    throw new Error(`Dashboard schema missing or query failed: ${result.error.message}`);
  }

  const total = (totalsResult.data || []).reduce((sum, row) => ({
    memberFund: sum.memberFund + Number((row as MonthlyTotalRow).member_fund),
    pig: sum.pig + Number((row as MonthlyTotalRow).pig),
    expense: sum.expense + Number((row as MonthlyTotalRow).expense),
  }), { memberFund: 0, pig: 0, expense: 0 });
  const selected = (totalsResult.data || []).find((row) => row.month === `${month}-01`) as MonthlyTotalRow | undefined;
  const monthly = selected ? { memberFund: Number(selected.member_fund), pig: Number(selected.pig), expense: Number(selected.expense) } : { memberFund: 0, pig: 0, expense: 0 };
  const pigTotals: Record<number, number> = {};
  for (const row of pigResult.data || []) {
    pigTotals[row.member_id] = (pigTotals[row.member_id] || 0) + Number(row.amount);
  }
  const FIXED_FUND_AMOUNT = 500_000;
  const highlightPaid = new Set<number>();
  const fixedFundByMonth = new Map<number, Map<string, number>>();
  const giaoLuuTotals = new Map<number, number>();
  for (const row of (fundResult.data || []) as FundRow[]) {
    const memberId = Number(row.member_id);
    if (!Number.isFinite(memberId) || memberId <= 0) continue;
    const paidMonth = row.period_month || (row.paid_date ? row.paid_date.slice(0, 7) : null);
    if (!paidMonth) continue;
    const amount = Number(row.amount) || 0;
    if ((row.description || "").toLocaleLowerCase("vi").includes("giao lưu")) {
      giaoLuuTotals.set(memberId, (giaoLuuTotals.get(memberId) ?? 0) + amount);
      continue;
    }
    const months = fixedFundByMonth.get(memberId) ?? new Map<string, number>();
    months.set(paidMonth, (months.get(paidMonth) ?? 0) + amount);
    fixedFundByMonth.set(memberId, months);
  }
  const paidFixedMonths = (memberId: number) =>
    [...(fixedFundByMonth.get(memberId)?.values() ?? [])].filter((amount) => amount >= FIXED_FUND_AMOUNT).length;
  for (const [memberId, months] of fixedFundByMonth) {
    if ((months.get(HIGHLIGHT_FUND_PERIOD) ?? 0) >= FIXED_FUND_AMOUNT) highlightPaid.add(memberId);
  }
  // Ai đã chuyển sang giao lưu (status hiện tại = former_fixed) thì không tính là cố định nữa.
  const giaoLuuNow = new Set<number>();
  for (const row of (statusResult.data || []) as StatusRow[]) {
    if (row.status !== "former_fixed") continue;
    if (row.start_date <= date && (!row.end_date || row.end_date >= date)) giaoLuuNow.add(Number(row.member_id));
  }
  const fixedMonths = (memberId: number) => giaoLuuNow.has(memberId) ? 0 : paidFixedMonths(memberId);
  // Thành viên cố định xếp trước (nhiều tháng quỹ hơn đứng trước),
  // sau đó tới thành viên giao lưu (tổng giao lưu nhiều hơn đứng trước); cùng nhóm thì theo alphabet.
  const sortedMembers = members
    .map(({ member_id, name }) => ({ member_id, name }))
    .sort((a, b) => {
      const fixedA = fixedMonths(a.member_id);
      const fixedB = fixedMonths(b.member_id);
      if ((fixedA > 0) !== (fixedB > 0)) return fixedB > 0 ? 1 : -1;
      const byGroup = fixedA > 0
        ? fixedB - fixedA
        : (giaoLuuTotals.get(b.member_id) ?? 0) - (giaoLuuTotals.get(a.member_id) ?? 0);
      return byGroup || a.name.localeCompare(b.name, "vi");
    });

  return <Dashboard
    date={date}
    month={month}
    view={view}
    members={sortedMembers}
    losses={(lossResult.data || []) as LossRow[]}
    pigTotals={pigTotals}
    highlightPaid={[...highlightPaid]}
    chart={{ total, monthly }}
    authorized={false}
  />;
}
