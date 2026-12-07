import { ScheduleCategory } from "@/types/schedule";
import {
  CATEGORY_META,
  isLeaveCategory,
  LEAVE_CATEGORY_ORDER,
  type LeaveCategory,
} from "@/constants/categories";

// const SLACK_WEBHOOK_URL = process.env.SLACK_WEBHOOK_URL
const SLACK_WEBHOOK_URL = process.env.SLACK_GENERAL_WEBHOOK_URL;

export { isLeaveCategory, type LeaveCategory };

// YYYY-MM-DD -> 2024. 3. 4(월)
const formatKoreanDate = (ymd: string) => {
  const [y, m, d] = ymd.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  const weekdays = ["일", "월", "화", "수", "목", "금", "토"];
  const dayName = weekdays[date.getUTCDay()];
  return `${y}. ${m}. ${d}(${dayName})`;
};

// YYYY-MM-DD -> 3월 4일(월)
const formatShortKoreanDate = (ymd: string) => {
  const [y, m, d] = ymd.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  const weekdays = ["일", "월", "화", "수", "목", "금", "토"];
  const dayName = weekdays[date.getUTCDay()];
  return `${m}월 ${d}일(${dayName})`;
};

const sendSlackMessage = async (payload: unknown) => {
  if (!SLACK_WEBHOOK_URL) {
    console.warn("SLACK_WEBHOOK_URL is not defined");
    return;
  }

  try {
    const response = await fetch(SLACK_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      console.error("Failed to send slack message", await response.text());
    }
  } catch (e) {
    console.error("Slack notify failed", e);
  }
};

export async function notifySlackLeave(params: {
  title: string;
  date: string;
  endDate?: string;
  isUpdated?: boolean;
  category: LeaveCategory;
}) {
  const range =
    params.endDate && params.endDate !== params.date
      ? `${formatKoreanDate(params.date)} ~ ${formatKoreanDate(params.endDate)}`
      : formatKoreanDate(params.date);

  const leaveLabel =
    CATEGORY_META[params.category].slackLeaveLabel ??
    CATEGORY_META[params.category].label;

  const statusLine = params.isUpdated
    ? `*${range}* ${leaveLabel}로 변경되었습니다.`
    : `*${range}* ${leaveLabel} 사용 예정입니다.`;
  const text = `${statusLine}\n업무에 참고 부탁드립니다 🙇‍♂️`;

  const attachments = [
    {
      color: "#36a64f",
      blocks: [
        {
          type: "header",
          text: {
            type: "plain_text",
            text: `🏖 ${params.title}`,
            emoji: true,
          },
        },
        {
          type: "section",
          fields: [
            {
              type: "mrkdwn",
              text: text,
            },
          ],
        },
      ],
    },
  ];

  await sendSlackMessage({ attachments });
}

export async function notifySlackReminder(params: {
  title: string;
  date: string;
  endDate?: string | null;
  category: ScheduleCategory;
}) {
  const range =
    params.endDate && params.endDate !== params.date
      ? `${formatKoreanDate(params.date)} ~ ${formatKoreanDate(params.endDate)}`
      : formatKoreanDate(params.date);

  const label = CATEGORY_META[params.category]?.label || "일정";
  const text = `*${range}* ${label} 리마인드 드립니다.\n업무에 참고 부탁드립니다 🙇‍♂️`;

  const attachments = [
    {
      color: "#36a64f",
      blocks: [
        {
          type: "header",
          text: {
            type: "plain_text",
            text: `🏖 ${params.title}`,
            emoji: true,
          },
        },
        {
          type: "section",
          fields: [
            {
              type: "mrkdwn",
              text: text,
            },
          ],
        },
      ],
    },
  ];

  await sendSlackMessage({ attachments });
}

type DailyLeaves = {
  date: string;
  leaves: { name: string; category: LeaveCategory }[];
};

const formatLeaveLines = (leaves: DailyLeaves["leaves"]) => {
  const grouped = new Map<LeaveCategory, string[]>();
  for (const leave of leaves) {
    const names = grouped.get(leave.category) ?? [];
    names.push(leave.name);
    grouped.set(leave.category, names);
  }

  return LEAVE_CATEGORY_ORDER.flatMap((category) => {
    const names = grouped.get(category);
    if (!names || names.length === 0) return [];
    const sorted = [...names].sort((a, b) => a.localeCompare(b, "ko"));
    return [`• *${CATEGORY_META[category].label}*: ${sorted.join(", ")}`];
  }).join("\n");
};

// 오늘 휴가자 + 다음 근무일 휴가 예정자. 대상이 없는 쪽은 블록 생략
export async function notifySlackDailyLeave(params: {
  today: DailyLeaves;
  next: DailyLeaves;
}) {
  const sections = [
    { emoji: "📅", suffix: "휴가 안내", ...params.today },
    { emoji: "🔔", suffix: "휴가 예정", ...params.next },
  ].filter((s) => s.leaves.length > 0);

  const blocks = sections.flatMap((s, i) => [
    ...(i > 0 ? [{ type: "divider" }] : []),
    {
      type: "header",
      text: {
        type: "plain_text",
        text: `${s.emoji} ${formatShortKoreanDate(s.date)} ${s.suffix}`,
        emoji: true,
      },
    },
    { type: "section", text: { type: "mrkdwn", text: formatLeaveLines(s.leaves) } },
  ]);

  await sendSlackMessage({ attachments: [{ color: "#36a64f", blocks }] });
}
