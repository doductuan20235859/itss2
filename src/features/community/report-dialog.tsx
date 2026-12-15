"use client";
import { useState } from "react";
import { Flag } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useDemo } from "@/features/demo/demo-provider";
import { makeId } from "@/lib/format";
export function ReportButton({
  type,
  contentId,
}: {
  type: "post" | "comment";
  contentId: string;
}) {
  const { user, state, setState, requireUser, notify } = useDemo();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("Thông tin có thể gây hiểu nhầm");
  function report() {
    if (!user) return;
    if (
      state.reports.some(
        (item) =>
          item.userId === user.id &&
          item.contentId === contentId &&
          item.type === type &&
          !item.resolved,
      )
    ) {
      notify("Bạn đã gửi báo cáo cho nội dung này.");
      setOpen(false);
      return;
    }
    setState((current) => ({
      ...current,
      reports: [
        ...current.reports,
        {
          id: makeId("report"),
          userId: user.id,
          contentId,
          type,
          reason,
          createdAt: new Date().toISOString(),
        },
      ],
    }));
    notify("Đã gửi báo cáo tới khu vực kiểm duyệt demo.");
    setOpen(false);
  }
  return (
    <>
      <button
        className="report-button"
        type="button"
        onClick={() => {
          if (requireUser()) setOpen(true);
        }}
        aria-label={
          type === "comment" ? "Báo cáo bình luận" : "Báo cáo bài viết"
        }
      >
        <Flag size={12} />
        Báo cáo
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="dialog-wide">
          <DialogHeader>
            <DialogTitle>Báo cáo nội dung</DialogTitle>
            <DialogDescription>
              Chọn lý do để người kiểm duyệt demo xem xét nội dung này.
            </DialogDescription>
          </DialogHeader>
          <div className="form-field">
            <label htmlFor={`report-${contentId}`}>Lý do báo cáo</label>
            <select
              id={`report-${contentId}`}
              className="field-input"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            >
              <option>Thông tin có thể gây hiểu nhầm</option>
              <option>Hướng dẫn thao tác nguy hiểm</option>
              <option>Quảng cáo hoặc spam</option>
              <option>Nội dung không phù hợp</option>
            </select>
          </div>
          <div className="form-actions">
            <button
              className="button button-secondary"
              onClick={() => setOpen(false)}
            >
              Hủy
            </button>
            <button className="button" onClick={report}>
              Gửi báo cáo
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
