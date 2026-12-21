import { describe, expect, it } from "vitest";
import { filterVisibleCircleAnswers } from "@/lib/answers-data";

describe("filterVisibleCircleAnswers (circle privacy)", () => {
  const allAnswers = [
    { id: "a_self", authorId: "user_anes", body: "My own answer" },
    { id: "a_amar", authorId: "user_amar", body: "Football with friends." },
    { id: "a_lejla", authorId: "user_lejla", body: "Coffee on the balcony." },
    { id: "a_harun", authorId: "user_harun", body: "Kafa u gradu i bilijar." },
    { id: "a_declined", authorId: "user_declined", body: "Should stay private." },
  ];

  it("shows only accepted friends and hides pending, declined, stranger, and self answers", () => {
    const visible = filterVisibleCircleAnswers(
      "user_anes",
      [
        { requesterId: "user_anes", addresseeId: "user_amar", status: "accepted" },
        { requesterId: "user_lejla", addresseeId: "user_anes", status: "pending" },
        {
          requesterId: "user_declined",
          addresseeId: "user_anes",
          status: "declined",
        },
      ],
      allAnswers
    );

    expect(visible.map((item) => item.authorId)).toEqual(["user_amar"]);
  });

  it("reveals a friend's answer immediately after their request is accepted (D30)", () => {
    const visibleAfterAccept = filterVisibleCircleAnswers(
      "user_anes",
      [
        { requesterId: "user_anes", addresseeId: "user_amar", status: "accepted" },
        { requesterId: "user_lejla", addresseeId: "user_anes", status: "accepted" },
      ],
      allAnswers
    );

    expect(visibleAfterAccept.map((item) => item.authorId)).toEqual([
      "user_amar",
      "user_lejla",
    ]);
  });
});
