import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { launch } from "./live-harness.mjs";
import { seed, dashboardFixture } from "./fixtures.ts";
import { today, expiry, shiftDay, balance } from "../src/domain.ts";
const browser = await launch();
await mkdir("tests/artifacts/checkout", { recursive: true });
try {
  for (const width of [1440, 390]) {
    const context = await browser.newContext({
        viewport: { width, height: 1000 },
      }),
      page = await context.newPage(),
      data = seed(),
      errors = [],
      writes = [],
      requests = new Map();
    data.memberships.find((s) => s.memberId === data.members[0].id).end =
      shiftDay(today(), 3);
    let failNext = false,
      failReload = false;
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("dialog", (d) => d.accept());
    await page.route("https://fonts.googleapis.com/**", (r) => r.abort());
    await page.route("https://fonts.gstatic.com/**", (r) => r.abort());
    const user = {
      id: "10000000-0000-4000-8000-000000000001",
      email: "checkout@example.invalid",
      aud: "authenticated",
      role: "authenticated",
      app_metadata: {},
      user_metadata: {},
    };
    const token = [
      Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString(
        "base64url",
      ),
      Buffer.from(
        JSON.stringify({
          sub: user.id,
          exp: Math.floor(Date.now() / 1000) + 3600,
          role: "authenticated",
        }),
      ).toString("base64url"),
      "layout-only",
    ].join(".");
    await page.route("**/auth/v1/**", (r) =>
      r.fulfill({
        contentType: "application/json",
        body: JSON.stringify(
          r.request().url().includes("/token")
            ? {
                access_token: token,
                refresh_token: "layout-only",
                token_type: "bearer",
                expires_in: 3600,
                user,
              }
            : user,
        ),
      }),
    );
    function payment(period, p, requestId) {
      data.payments.push({
        id: crypto.randomUUID(),
        requestId,
        membershipId: period.id,
        memberId: period.memberId,
        amount: p.amount,
        method: p.method,
        reference: p.reference || "",
        at: p.paymentDate && p.paymentDate !== today() ? `${p.paymentDate}T12:00:00+05:30` : new Date().toISOString(),
        receipt: `GD-${String(data.payments.length + 1).padStart(6, "0")}`,
        voided: false,
        voidReason: "",
        memberName: data.members.find((m) => m.id === period.memberId).name,
      });
    }
    function membership(memberId, p) {
      const period = {
        id: crypto.randomUUID(),
        memberId,
        planName: data.plans.find((x) => x.id === p.planId).name,
        start: p.start,
        end: expiry(p.start, data.plans.find((x) => x.id === p.planId).months),
        amount: p.amount,
        baseAmount: p.baseAmount,
        discountType: p.discountType,
        discountValue: p.discountValue,
        dueDate: p.dueDate || p.start,
      };
      data.memberships.push(period);
      if (p.amount > 0 && !p.deferPayment)
        payment(period, p.payment, p.payment.requestId);
    }
    await page.route("**/rest/v1/rpc/**", async (r) => {
      const endpoint = new URL(r.request().url()).pathname.split("/").at(-1);
      let result = null;
      if (endpoint === "get_gym_data" || endpoint === "get_gym_dashboard") {
        if (failReload) {
          failReload = false;
          await r.fulfill({
            status: 503,
            contentType: "application/json",
            body: JSON.stringify({ message: "reload unavailable" }),
          });
          return;
        }
        result =
          endpoint === "get_gym_dashboard" ? dashboardFixture(data) : data;
      } else if (endpoint === "my_role") result = "owner";
      else if (endpoint === "is_developer") result = false;
      else if (endpoint === "gym_action") {
        const a = r.request().postDataJSON();
        writes.push(a);
        if (failNext) {
          failNext = false;
          await r.fulfill({
            status: 400,
            contentType: "application/json",
            body: JSON.stringify({
              message: "Checkout could not be saved. Please retry.",
            }),
          });
          return;
        }
        if (!requests.has(a.request_id)) {
          const p = a.payload;
          if (a.action_type === "member") {
            if (p.id)
              Object.assign(
                data.members.find((m) => m.id === p.id),
                p,
              );
            else {
              const m = {
                ...p,
                id: crypto.randomUUID(),
                joined: p.joined || today(),
                archived: false,
              };
              delete m.enrollment;
              data.members.push(m);
              if (p.enrollment) membership(m.id, p.enrollment);
            }
          } else if (a.action_type === "membership") membership(p.memberId, p);
          else if (a.action_type === "payment")
            payment(
              data.memberships.find((s) => s.id === p.membershipId),
              p,
              a.request_id,
            );
          else if (a.action_type !== "export")
            throw Error("Unexpected test action " + a.action_type);
          requests.set(a.request_id, a);
        }
      } else throw Error("Unexpected RPC " + endpoint);
      await r.fulfill({
        contentType: "application/json",
        body: JSON.stringify(result),
      });
    });
    await page.goto(process.env.GYMDESK_TEST_URL || "http://127.0.0.1:5173/", {
      waitUntil: "domcontentloaded",
    });
    await page.getByLabel("Email address").fill(user.email);
    await page.getByLabel("Password").fill("test-password");
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await page
      .getByRole("heading", { name: "Dashboard", exact: true })
      .waitFor();
    async function nav(name) {
      if (width < 900)
        await page
          .getByRole("button", { name: "Open navigation", exact: true })
          .click();
      await page.getByRole("button", { name, exact: true }).click();
    }
    async function close() {
      await page
        .getByRole("button", { name: "Close dialog", exact: true })
        .click();
    }
    async function receipt() {
      await page
        .getByRole("heading", { name: "Payment receipt", exact: true })
        .waitFor();
      assert(await page.getByRole("dialog").innerText());
      await page.locator(".receipt-whatsapp-menu > summary").click();
      const link = page.getByRole("link", {
        name: "Payment Receipt",
        exact: true,
      });
      const href = await link.getAttribute("href");
      assert(href.startsWith("https://wa.me/91"));
      assert(decodeURIComponent(href).includes("Receipt: GD-"));
      assert.equal(await link.getAttribute("target"), "_blank");
      const lastWrite = writes.at(-1);
      const extensionConfirmation = page.getByRole("link", { name: "Extension Confirmation", exact: true });
      if (lastWrite?.action_type === "membership") {
        assert(await extensionConfirmation.isVisible());
        const extensionHref = await extensionConfirmation.getAttribute("href");
        const payment = data.payments.find(p => p.requestId === lastWrite.payload.payment.requestId);
        const period = data.memberships.find(s => s.id === payment.membershipId);
        const message = decodeURIComponent(extensionHref);
        assert(message.includes("has been extended"));
        assert(message.includes(payment.receipt));
        assert(message.includes(period.planName));
        assert.equal(await extensionConfirmation.getAttribute("target"), "_blank");
      } else if (lastWrite?.action_type === "member") {
        assert.equal(await extensionConfirmation.count(), 0);
      }

      await close();
    }
    // Dashboard places expired members beside dues and recent payments beside birthdays.
    assert.equal(await page.locator(".dashboard-board .recent-members-panel").count(), 0);
    const dashboardOrder = await page.locator(".dashboard-board").evaluate(el => Array.from(el.children).map(child => child.className));
    const expiredPosition = dashboardOrder.findIndex(c => c.includes("expired-members-panel"));
    const paymentsPosition = dashboardOrder.findIndex(c => c.includes("dashboard-recent-payments"));
    const collectionsPosition = dashboardOrder.findIndex(c => c.includes("collection-panel"));
    const birthdayPosition = dashboardOrder.findIndex(c => c.includes("birthday-highlights"));
    assert(expiredPosition >= 0 && expiredPosition < collectionsPosition);
    assert(paymentsPosition > collectionsPosition && birthdayPosition === paymentsPosition + 1);
    const expiredCard = page.locator(".expired-members-panel");
    const expiredRow = expiredCard.locator(".expired-member-row").filter({ hasText: "Vikram Singh" });
    assert.equal(await expiredRow.getByRole("button", { name: "Extend Membership", exact: true }).count(), 0);
    const expiryHref = await expiredRow.getByRole("link", { name: "WhatsApp Message", exact: true }).getAttribute("href");
    assert(expiryHref.startsWith("https://wa.me/91"));
    assert(decodeURIComponent(expiryHref).includes("expired on"));
    assert(!decodeURIComponent(expiryHref).includes("pending membership fee"));
    if (width === 390) {
      for (const mobileWidth of [320, 360, 390]) {
        await page.setViewportSize({ width: mobileWidth, height: 1000 });
        const reminderButton = expiredRow.getByRole("link", { name: "WhatsApp Message", exact: true });
        await reminderButton.scrollIntoViewIfNeeded();
        const layout = await reminderButton.evaluate(el => {
          const button = el.getBoundingClientRect(), icon = el.querySelector("svg").getBoundingClientRect();
          const text = el.querySelector(".expired-reminder-label");
          const labelVisible = getComputedStyle(text).display !== "none";
          const member = el.parentElement.querySelector(".expired-member-open").getBoundingClientRect();
          const bounds = labelVisible ? [icon, text.getBoundingClientRect()] : [icon];
          return { fits: el.scrollWidth <= el.clientWidth + 1, height: button.height, labelVisible,
            rightAligned: button.left >= member.right && Math.abs((button.top + button.bottom) / 2 - (member.top + member.bottom) / 2) < 2,
            inside: bounds.every(rect => rect.left >= button.left && rect.right <= button.right && rect.top >= button.top && rect.bottom <= button.bottom) };
        });
        assert(layout.fits && layout.inside, `Reminder icon and text stay inside button at ${mobileWidth}px`);
        assert(layout.height >= 44, "Reminder keeps a usable touch target");
        assert(layout.rightAligned && !layout.labelVisible, "Narrow rows keep an icon-only reminder on the right");
      }
    }

    await expiredCard.getByRole("button", { name: "View all expired members" }).click();
    assert.equal(await page.getByRole("button", { name: /^Expired \(/ }).getAttribute("aria-pressed"), "true");
    await nav("Dashboard");
    await nav("Fees & receipts");
    await page.getByRole("button", { name: "Collect payment", exact: true }).click();
    assert.equal(await page.locator('.checkout-form h3').filter({ hasText: 'Select member' }).count(), 1);
    const searchBounds = await page.locator('.checkout-search').boundingBox();
    const iconBounds = await page.locator('.checkout-search > svg').boundingBox();
    assert(iconBounds.x >= searchBounds.x && iconBounds.x + iconBounds.width <= searchBounds.x + searchBounds.width, 'Search icon stays inside the input container');
    assert(
      await page
        .getByRole("button", { name: "Receive full payment", exact: true })
        .isDisabled(),
    );
    assert.equal(writes.length, 0);
    await page.getByLabel("Search member", { exact: true }).fill("Arjun");
    await page.locator(".checkout-results button").first().click();
    assert(
      await page
        .getByRole("button", { name: "Receive full payment", exact: true })
        .isDisabled(),
    );
    assert.equal(
      await page.getByLabel("Payment method", { exact: true }).count(),
      0,
    );
    await page
      .getByRole("button", { name: "Extend membership", exact: true })
      .click();
    const member = data.members[0],
      previous = data.memberships.find((s) => s.memberId === member.id);
    assert.equal(
      await page.getByLabel("Start date", { exact: true }).inputValue(),
      shiftDay(previous.end, 1),
    );
    await page
      .getByLabel("Membership plan", { exact: true })
      .selectOption(data.plans[1].id);
    await page
      .getByLabel("Discount type", { exact: true })
      .selectOption("percent");
    await page.getByLabel("Discount", { exact: true }).fill("10");
    assert.equal(
      await page
        .getByLabel("Amount received (₹)", { exact: true })
        .inputValue(),
      "2700.00",
    );
    assert(
      (await page
        .getByLabel("Amount received (₹)", { exact: true })
        .getAttribute("readonly")) !== null,
    );
    await page
      .getByLabel("Payment method", { exact: true })
      .selectOption("UPI");
    assert.equal(await page.getByLabel("Transaction reference", { exact: true }).getAttribute("required"), null, "Digital payment reference is optional");
    await page
      .getByLabel("Transaction reference", { exact: true })
      .fill("UPI-CHECKOUT-001");
    for (const theme of ["light", "dark"]) {
      if (theme === "dark") {
        await close();
        await page
          .getByRole("button", { name: "Switch to dark theme", exact: true })
          .click();
        await page
          .getByRole("button", { name: "Collect payment", exact: true })
          .click();
        await page.getByLabel("Search member", { exact: true }).fill("Arjun");
        await page.locator(".checkout-results button").first().click();
        await page
          .getByRole("button", { name: "Extend membership", exact: true })
          .click();
      }
      assert(
        await page
          .getByRole("dialog")
          .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
      );
      await page.screenshot({
        path: `tests/artifacts/checkout/purchase-${theme}-${width}.png`,
        animations: "disabled",
      });
    }
    // Reapply a deterministic discounted purchase after the theme comparison.
    const historicalPaymentDate = shiftDay(today(), -10);
    await page.getByLabel("Payment date", { exact: true }).fill(historicalPaymentDate);
    await page
      .getByLabel("Membership plan", { exact: true })
      .selectOption(data.plans[1].id);
    await page
      .getByLabel("Discount type", { exact: true })
      .selectOption("percent");
    await page.getByLabel("Discount", { exact: true }).fill("10");
    await page
      .getByLabel("Payment method", { exact: true })
      .selectOption("UPI");
    await page
      .getByLabel("Transaction reference", { exact: true })
      .fill("");
    await page
      .getByRole("button", { name: "Receive full payment", exact: true })
      .click();
    await receipt();
    assert.equal(writes.at(-1).action_type, "membership");
    assert.equal(writes.at(-1).payload.payment.amount, 270000);
    assert.equal(writes.at(-1).payload.payment.paymentDate, historicalPaymentDate);
    assert.equal(balance(data, member.id), 0);
    // Existing full balance settlement keeps the historic partial receipt.
    await page
      .getByRole("button", { name: "Collect payment", exact: true })
      .click();
    await page.getByLabel("Search member", { exact: true }).fill("Rohan");
    await page.locator(".checkout-results button").first().click();
    assert.equal(
      await page
        .getByRole("button", { name: "Collect pending fee", exact: true })
        .getAttribute("aria-pressed"),
      "true",
    );
    assert.equal(
      await page
        .getByLabel("Amount received (₹)", { exact: true })
        .inputValue(),
      "700.00",
    );
    await page
      .getByRole("button", { name: "Receive full payment", exact: true })
      .click();
    await receipt();
    assert.equal(writes.at(-1).action_type, "payment");
    assert.equal(writes.at(-1).payload.amount, 70000);
    // Once extended, the paid membership cannot be bought again through collection.
    await nav("Members");
    await page
      .getByRole("textbox", { name: "Search name, phone or member ID" })
      .fill("Arjun");
    await page
      .getByRole("button", { name: "Open Arjun Mehta", exact: true })
      .click();
    assert.equal(
      await page.getByRole("button", { name: "Renew", exact: true }).count(),
      0,
    );
    assert(await page.getByRole("button", { name: "Collect payment", exact: true }).isDisabled());
    await nav("Fees & receipts");
    await page
      .getByRole("button", { name: "Collect payment", exact: true })
      .click();
    await page.getByLabel("Search member", { exact: true }).fill("Arjun");
    await page.locator(".checkout-results button").first().click();
    assert(
      await page
        .getByRole("button", { name: "Receive full payment", exact: true })
        .isDisabled(),
    );
    assert.equal(
      await page
        .getByRole("button", { name: "Extend membership", exact: true })
        .count(),
      0,
    );
    await close();
    // One registration submission carries member + membership + full payment; a retry preserves entered values.
    await nav("Dashboard");
    await page.getByRole("button", { name: "Add member", exact: true }).click();
    const dobBounds = await page.locator('input[name="dob"]').boundingBox();
    const ageBounds = await page.locator('#member-age').boundingBox();
    assert(dobBounds.x + dobBounds.width <= ageBounds.x - 6, 'DOB and age do not overlap');
    for (const input of await page.locator('.modal input[type="date"]').all()) {
      const bounds = await input.boundingBox();
      const container = await input.locator('..').boundingBox();
      assert(bounds.x >= container.x - 1 && bounds.x + bounds.width <= container.x + container.width + 1, 'Date input stays inside its field');
      assert.equal(await input.evaluate((element) => getComputedStyle(element).textAlign), 'left');
    }
    await page.screenshot({ path: `tests/artifacts/checkout/registration-date-layout-${width}.png`, animations: 'disabled' });
    await page
      .getByLabel("Full name", { exact: true })
      .fill("Checkout New Member");
    await page.getByLabel("Phone number", { exact: true }).fill("9876543219");
    await page.getByLabel("Discount", { exact: true }).fill("200");
    assert.equal(
      await page
        .getByLabel("Amount received (₹)", { exact: true })
        .inputValue(),
      "1000.00",
    );
    failNext = true;
    await page
      .getByRole("button", { name: "Complete registration", exact: true })
      .click();
    await page
      .getByText("Checkout could not be saved. Please retry.", { exact: true })
      .waitFor();
    assert.equal(
      await page.getByLabel("Full name", { exact: true }).inputValue(),
      "Checkout New Member",
    );
    const failedId = writes.at(-1).request_id;
    await page
      .getByRole("button", { name: "Complete registration", exact: true })
      .click();
    await receipt();
    assert.equal(writes.at(-1).request_id, failedId);
    assert.equal(writes.at(-1).payload.enrollment.payment.amount, 100000);
    assert.equal(
      data.members.filter((m) => m.name === "Checkout New Member").length,
      1,
    );
    await page
      .getByRole("button", { name: "Edit member", exact: true })
      .click();
    assert.equal(
      await page
        .getByRole("heading", { name: "Payment received", exact: true })
        .count(),
      0,
    );
    await close();
    // Paid future starts and unpaid current starts retain independent dates.
    for (const deferred of [false, true]) {
      await nav("Dashboard");
      await page
        .getByRole("button", { name: "Add member", exact: true })
        .click();
      const name = deferred ? "Deferred New Member" : "Future Start Member";
      assert.equal(
        await page.getByLabel("Joining date", { exact: true }).inputValue(),
        today(),
      );
      await page
        .getByLabel("Joining date", { exact: true })
        .fill(shiftDay(today(), -2));
      assert.equal(await page.getByLabel("Start date", { exact: true }).inputValue(), shiftDay(today(), -2));
      assert.equal(await page.getByLabel("Payment date", { exact: true }).inputValue(), shiftDay(today(), -2));
      await page.getByLabel("Start date", { exact: true }).fill(shiftDay(today(), 1));
      await page.getByLabel("Payment date", { exact: true }).fill(shiftDay(today(), -1));
      await page.getByLabel("Joining date", { exact: true }).fill(shiftDay(today(), -3));
      assert.equal(await page.getByLabel("Start date", { exact: true }).inputValue(), shiftDay(today(), 1));
      assert.equal(await page.getByLabel("Payment date", { exact: true }).inputValue(), shiftDay(today(), -1));
      await page.getByLabel("Joining date", { exact: true }).fill(shiftDay(today(), -2));
      await page.getByLabel("Full name", { exact: true }).fill(name);
      await page
        .getByLabel("Phone number", { exact: true })
        .fill(deferred ? "9876543223" : "9876543222");
      await page
        .getByLabel("Start date", { exact: true })
        .fill(deferred ? today() : shiftDay(today(), 3));
      if (deferred) {
        await page
          .getByRole("radio", { name: "Pay later", exact: true })
          .check();
        await page
          .getByLabel("Payment due date", { exact: true })
          .fill(shiftDay(today(), 3));
        assert.equal(
          await page.locator('input[name="receivedAmount"]').count(),
          0,
        );
      }
      await page
        .getByRole("button", { name: "Complete registration", exact: true })
        .click();
      if (deferred) {
        await page
          .getByRole("heading", { name: "Member registered", exact: true })
          .waitFor();
        assert.equal(writes.at(-1).payload.enrollment.deferPayment, true);
        assert.equal(writes.at(-1).payload.enrollment.payment, undefined);
        assert.equal(
          writes.at(-1).payload.enrollment.dueDate,
          shiftDay(today(), 3),
        );
        assert(balance(data, data.members.find((m) => m.name === name).id) > 0);
        await close();
        const deferredMember = data.members.find((m) => m.name === name);
        await nav("Dashboard");
        await page.getByRole("button", { name: "View pending fees", exact: true }).click();
        await page
          .getByLabel("Search pending payments", { exact: true })
          .fill(name);
        const pendingPanel = page.locator(".pending-payments-panel");
        assert.equal(await pendingPanel.locator("tbody tr").count(), 1);
        await page.screenshot({ path: `tests/artifacts/checkout/pending-payments-${width}.png`, fullPage: true, animations: "disabled" });
        const originalPeriod = {
          ...data.memberships.find((s) => s.memberId === deferredMember.id),
        };
        assert.equal(
          data.payments.filter((p) => p.memberId === deferredMember.id).length,
          0,
        );
        await pendingPanel
          .getByRole("button", { name: "Collect Payment", exact: true })
          .click();
        assert(
          await page
            .getByRole("button", {
              name: "Extend membership",
              exact: true,
            })
            .isDisabled(),
        );
        await page
          .getByLabel("Outstanding membership", { exact: true })
          .waitFor();
        await page
          .getByRole("button", { name: "Receive full payment", exact: true })
          .click();
        await receipt();
        assert.equal(balance(data, deferredMember.id), 0);
        assert.equal(
          data.payments.filter((p) => p.memberId === deferredMember.id).length,
          1,
        );
        assert.deepEqual(
          data.memberships.find((s) => s.id === originalPeriod.id),
          originalPeriod,
        );
        await nav("Dashboard");
        await page.getByRole("button", { name: "View pending fees", exact: true }).click();
        await page
          .getByLabel("Search pending payments", { exact: true })
          .fill(name);
        await page
          .getByText("No matching pending members.", { exact: true })
          .waitFor();
      } else {
        await receipt();
        assert.equal(
          writes.at(-1).payload.enrollment.start,
          shiftDay(today(), 3),
        );
        assert.equal(writes.at(-1).payload.joined, shiftDay(today(), -2));
        await page
          .getByRole("button", { name: "Edit member", exact: true })
          .click();
        assert.equal(
          await page.getByLabel("Joining date", { exact: true }).inputValue(),
          shiftDay(today(), -2),
        );
        await close();
      }
    }
    // Profile-only registration does not create a membership or receipt.
    await nav("Dashboard");
    await page.getByRole("button", { name: "Add member", exact: true }).click();
    await page.getByLabel("Full name", { exact: true }).fill("Profile Only");
    await page.getByLabel("Phone number", { exact: true }).fill("9876543220");
    await page.getByLabel("Add membership", { exact: true }).uncheck();
    await page
      .getByRole("button", { name: "Complete registration", exact: true })
      .click();
    await page
      .getByRole("button", { name: "Edit member", exact: true })
      .waitFor();
    assert(!writes.at(-1).payload.enrollment);
    await page
      .getByRole("heading", { name: "Member registered", exact: true })
      .waitFor();
    const welcome = await page
      .getByRole("dialog", { name: "Member registered", exact: true })
      .getByRole("link", { name: "WhatsApp Message", exact: true })
      .getAttribute("href");
    assert(welcome.includes("919876543220"));
    assert(decodeURIComponent(welcome).includes("Profile Only"));
    await close();
    // Expired + paid member can purchase a new period directly from their profile.
    await nav("Members");
    await page.getByRole("textbox", { name: "Search name, phone or member ID" }).fill("Vikram");
    await page.getByRole("button", { name: "Open Vikram Singh", exact: true }).click();
    const expiredMember = data.members.find(m => m.name === "Vikram Singh");
    const expiredPeriod = { ...data.memberships.find(s => s.memberId === expiredMember.id) };
    const oldReceipt = { ...data.payments.find(p => p.memberId === expiredMember.id) };
    const periodsBeforePurchase = data.memberships.filter(s => s.memberId === expiredMember.id).length;
    await nav("Members");
    await page.getByRole("textbox", { name: "Search name, phone or member ID" }).fill("Vikram");
    const expiredChip = page.getByRole("button", { name: /^Expired \(/ });
    assert(await expiredChip.count() === 1);
    const memberRow = page.locator(".member-records tbody tr").filter({ hasText: "Vikram Singh" });
    const listShortcut = memberRow.getByRole("button", { name: "Extend Membership", exact: true });
    assert(await listShortcut.isEnabled());
    await listShortcut.click();
    await page.getByRole("heading", { name: "Extend Membership", exact: true }).waitFor();
    await close();
    await page.getByRole("button", { name: "Open Vikram Singh", exact: true }).click();
    const profileMessage = page.getByRole("link", { name: "WhatsApp Message", exact: true });
    assert(await profileMessage.isVisible());
    assert(decodeURIComponent(await profileMessage.getAttribute("href")).includes("expired on"));
    const shortcut = page.getByRole("button", { name: "Extend Membership", exact: true });
    assert(await shortcut.isEnabled());
    await shortcut.click();
    await page.getByRole("heading", { name: "Extend Membership", exact: true }).waitFor();
    assert.equal(await page.getByLabel("Start date", { exact: true }).inputValue(), today());
    assert(await page.getByRole("button", { name: "Receive full payment", exact: true }).isEnabled());
    await page.getByRole("button", { name: "Receive full payment", exact: true }).click();
    await receipt();
    assert.equal(writes.at(-1).action_type, "membership");
    assert.equal(data.memberships.filter(s => s.memberId === expiredMember.id).length, periodsBeforePurchase + 1);
    assert.deepEqual(data.memberships.find(s => s.id === expiredPeriod.id), expiredPeriod);
    assert.deepEqual(data.payments.find(p => p.id === oldReceipt.id), oldReceipt);
    assert.equal(await page.getByRole("button", { name: "Extend Membership", exact: true }).count(), 0);
    assert(await page.getByRole("button", { name: "Collect payment", exact: true }).isDisabled());
    await nav("Dashboard");
    await page.getByRole("button", { name: "Add member", exact: true }).click();
    await page
      .getByLabel("Full name", { exact: true })
      .fill("Committed Without Refresh");
    await page.getByLabel("Phone number", { exact: true }).fill("9876543221");
    await page.getByLabel("Add membership", { exact: true }).uncheck();
    failReload = true;
    await page
      .getByRole("button", { name: "Complete registration", exact: true })
      .click();
    await page
      .getByText(
        "Saved successfully, but updated records could not be loaded.",
        { exact: false },
      )
      .first()
      .waitFor();
    assert.equal(await page.getByRole("dialog").count(), 0);
    assert.equal(
      data.members.filter((m) => m.name === "Committed Without Refresh").length,
      1,
    );
    assert.deepEqual(errors, []);
    await context.close();
  }
  console.log(
    "PASS: member-first full checkout, plan selection, discounts, reference validation, legacy settlement, renewal, atomic registration payload, retry preservation and profile-only save on desktop/mobile. Mocked services only.",
  );
} finally {
  await browser.close();
}
