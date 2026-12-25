import { AccountOverview } from "@/components/account/AccountOverview";
import { RequireAuth } from "@/components/auth/RequireAuth";

export default function AccountPage() {
  return (
    <RequireAuth roles={["CUSTOMER", "SUPER_ADMIN"]}>
      <AccountOverview />
    </RequireAuth>
  );
}
