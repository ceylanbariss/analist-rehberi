"use client";

import { RoleBadge } from "@/components/admin/users/RoleBadge";
import { ROOT_SUPER_ADMIN_EMAIL } from "@/src/config/roles";
import type { AdminRole, AdminUser } from "@/types/admin";
import { formatDistanceToNow } from "date-fns";
import { tr } from "date-fns/locale";
import { Check, ChevronDown } from "lucide-react";
import { useState } from "react";

const ROLES: AdminRole[] = ["member", "admin", "super_admin"];

export const ROLE_LABELS: Record<AdminRole, string> = {
  super_admin: "Admin",
  admin: "Writer",
  member: "Member",
};

const ROLE_DOT: Record<AdminRole, string> = {
  super_admin: "bg-[#7C3AED]",
  admin: "bg-[#0097A7]",
  member: "bg-[#BCBCBC]",
};

interface ConfirmState {
  uid: string;
  displayName: string;
  newRole: AdminRole;
}

interface ToastState {
  message: string;
  type: "success" | "error";
}

interface Props {
  users: AdminUser[];
  currentUserRole: AdminRole | null;
  currentUserEmail: string | null;
  onRoleChange: (uid: string, role: AdminRole) => Promise<void>;
}

export function UserTable({ users, currentUserRole, currentUserEmail, onRoleChange }: Props) {
  const [loading, setLoading] = useState<string | null>(null);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [dropdownPos, setDropdownPos] = useState<{ top: number; left: number } | null>(null);
  const [confirm, setConfirm] = useState<ConfirmState | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  function toggleDropdown(uid: string, e: React.MouseEvent<HTMLButtonElement>) {
    if (openDropdown === uid) {
      setOpenDropdown(null);
      setDropdownPos(null);
    } else {
      const rect = e.currentTarget.getBoundingClientRect();
      setDropdownPos({ top: rect.bottom + 6, left: rect.left });
      setOpenDropdown(uid);
    }
  }

  function showToast(message: string, type: "success" | "error") {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }

  function requestRoleChange(u: AdminUser, newRole: AdminRole) {
    if (newRole === u.role) return;
    setConfirm({ uid: u.uid, displayName: u.displayName || u.email, newRole });
  }

  async function confirmRoleChange() {
    if (!confirm) return;
    const { uid, newRole } = confirm;
    setLoading(uid);
    setConfirm(null);
    try {
      await onRoleChange(uid, newRole);
      showToast("Rol güncellendi", "success");
    } catch {
      showToast("Güncelleme başarısız", "error");
    } finally {
      setLoading(null);
    }
  }

  function isLocked(u: AdminUser): boolean {
    if (u.email === ROOT_SUPER_ADMIN_EMAIL) return true;
    if (u.email === currentUserEmail) return true;
    return false;
  }

  function lockReason(u: AdminUser): string {
    if (u.email === ROOT_SUPER_ADMIN_EMAIL) return "Sistem sahibinin rolü değiştirilemez";
    return "Kendi rolünüzü değiştiremezsiniz";
  }

  const canManageRoles = currentUserRole === "super_admin";

  if (users.length === 0) {
    return <p className="py-10 text-center text-sm text-[#767676]">Henüz kayıtlı kullanıcı yok.</p>;
  }

  return (
    <>
      <div className="overflow-hidden rounded-xl border border-[#E8E2D4] bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[#F2EEE6]">
              {["Kullanıcı", "E-posta", "Rol", "Kayıt Tarihi", "Son Giriş"].map((h) => (
                <th
                  key={h}
                  className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-[#767676]"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.map((u, i) => {
              const locked = isLocked(u);
              return (
                <tr
                  key={u.uid}
                  className={`border-b border-[#E8E2D4] hover:bg-[#FAF8F3] ${
                    i === users.length - 1 ? "border-b-0" : ""
                  }`}
                >
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#32533B] text-xs font-semibold text-white">
                        {u.displayName
                          ?.split(" ")
                          .map((w) => w[0])
                          .join("")
                          .toUpperCase()
                          .slice(0, 2) ?? "?"}
                      </div>
                      <div>
                        <p className="font-medium text-[#1A1A1A]">{u.displayName || "(isimsiz)"}</p>
                        {u.email === currentUserEmail && (
                          <p className="text-[10px] text-[#A0A0A0]">Sen</p>
                        )}
                        {u.email === ROOT_SUPER_ADMIN_EMAIL && (
                          <p className="text-[10px] text-[#7C3AED]">Sistem sahibi</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-3 text-[#4A4A4A]">{u.email}</td>
                  <td className="px-6 py-3">
                    {canManageRoles && !locked ? (
                      <div className="relative inline-block">
                        <button
                          onClick={(e) => toggleDropdown(u.uid, e)}
                          disabled={loading === u.uid}
                          className="flex items-center gap-2 rounded-lg border border-[#E8E2D4] bg-white px-3 py-1.5 text-xs font-medium text-[#1A1A1A] shadow-sm transition-all hover:border-[#32533B] hover:bg-[#FAF8F3] disabled:opacity-50"
                        >
                          <span className={`h-2 w-2 rounded-full ${ROLE_DOT[u.role]}`} />
                          {ROLE_LABELS[u.role]}
                          <ChevronDown
                            size={12}
                            className={`text-[#767676] transition-transform ${
                              openDropdown === u.uid ? "rotate-180" : ""
                            }`}
                          />
                        </button>

                        {openDropdown === u.uid && dropdownPos && (
                          <>
                            <div
                              className="fixed inset-0 z-30"
                              onClick={() => {
                                setOpenDropdown(null);
                                setDropdownPos(null);
                              }}
                            />
                            <div
                              className="fixed z-40 w-36 overflow-hidden rounded-xl border border-[#E8E2D4] bg-white shadow-xl"
                              style={{ top: dropdownPos.top, left: dropdownPos.left }}
                            >
                              {ROLES.map((r) => (
                                <button
                                  key={r}
                                  onClick={() => {
                                    requestRoleChange(u, r);
                                    setOpenDropdown(null);
                                    setDropdownPos(null);
                                  }}
                                  className={`flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-xs transition-colors hover:bg-[#FAF8F3] ${
                                    u.role === r ? "font-medium text-[#32533B]" : "text-[#4A4A4A]"
                                  }`}
                                >
                                  <span
                                    className={`h-2 w-2 shrink-0 rounded-full ${ROLE_DOT[r]}`}
                                  />
                                  {ROLE_LABELS[r]}
                                  {u.role === r && (
                                    <Check size={11} className="ml-auto text-[#32533B]" />
                                  )}
                                </button>
                              ))}
                            </div>
                          </>
                        )}
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <RoleBadge role={u.role} />
                        {locked && canManageRoles && (
                          <span
                            className="cursor-default text-sm text-[#A0A0A0]"
                            title={lockReason(u)}
                          >
                            🔒
                          </span>
                        )}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-3 text-[#767676]">
                    {u.createdAt
                      ? formatDistanceToNow(new Date(u.createdAt as unknown as number), {
                          addSuffix: true,
                          locale: tr,
                        })
                      : "—"}
                  </td>
                  <td className="px-6 py-3 text-[#767676]">
                    {u.lastLogin
                      ? formatDistanceToNow(new Date(u.lastLogin as unknown as number), {
                          addSuffix: true,
                          locale: tr,
                        })
                      : "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Confirm Modal */}
      {confirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="font-newsreader mb-2 text-lg font-semibold text-[#1A1A1A]">
              Rol değiştir
            </h2>
            <p className="mb-6 text-sm text-[#4A4A4A]">
              <span className="font-medium">{confirm.displayName}</span> kullanıcısının rolü{" "}
              <span
                className="font-medium"
                style={{
                  color:
                    confirm.newRole === "super_admin"
                      ? "#7C3AED"
                      : confirm.newRole === "admin"
                        ? "#0097A7"
                        : "#767676",
                }}
              >
                {ROLE_LABELS[confirm.newRole]}
              </span>{" "}
              yapılacak. Devam edilsin mi?
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirm(null)}
                className="flex-1 rounded-lg border border-[#E8E2D4] px-4 py-2 text-sm text-[#4A4A4A] transition-colors hover:bg-[#F2EEE6]"
              >
                İptal
              </button>
              <button
                onClick={confirmRoleChange}
                className="flex-1 rounded-lg bg-[#32533B] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#2A4732]"
              >
                Onayla
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 rounded-xl px-5 py-3 text-sm font-medium text-white shadow-lg ${
            toast.type === "success" ? "bg-[#32533B]" : "bg-red-600"
          }`}
        >
          {toast.message}
        </div>
      )}
    </>
  );
}
