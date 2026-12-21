// The Contact box of the nav: opens from its pill; closes on Esc, a click elsewhere, Tab out, or when the pill scrolls away.
const COPIED_FOR = 1600; // ms the tick stays

export function navContact(root: HTMLElement) {
	const trigger = root.querySelector<HTMLButtonElement>("[data-contact-trigger]")!;
	const copy = root.querySelector<HTMLButtonElement>("[data-copy]")!;
	const status = root.querySelector<HTMLElement>("[data-copy-status]")!;
	const box = root.querySelector<HTMLElement>("[data-contact-box]")!;
	const stretch = root.hasAttribute("data-stretch");
	const isOpen = () => root.hasAttribute("data-open");
	let closing = 0;
	const set = (open: boolean, instant = false) => {
		root.toggleAttribute("data-instant", instant);
		root.toggleAttribute("data-open", open);
		trigger.setAttribute("aria-expanded", String(open));
		if (stretch) glass(open);
	};
	// CONTACT_STRETCH: the glass (GlassPopup) watches the box itself: data-open while open, data-ending-style while it
	// closes, and the box stays until every animation in it has finished (the glass finishes its own once it is back in the pill).
	function glass(open: boolean) {
		const turn = ++closing;
		if (open) {
			box.removeAttribute("data-ending-style");
			box.setAttribute("data-open", "");
			return;
		}
		if (!box.hasAttribute("data-open")) return;
		box.setAttribute("data-ending-style", "");
		const done = () => {
			if (turn !== closing) return; // reopened on the way: it carries on from there
			box.removeAttribute("data-ending-style");
			box.removeAttribute("data-open");
		};
		requestAnimationFrame(() => {
			Promise.all(box.getAnimations({ subtree: true }).map((a) => a.finished)).then(done, done);
			setTimeout(done, 2000); // safety: never left half shut
		});
	}

	// detail 0 = Enter or Space: no animation for the keyboard
	trigger.addEventListener("click", (e) => set(!isOpen(), e.detail === 0));
	document.addEventListener("pointerdown", (e) => isOpen() && !root.contains(e.target as Node) && set(false));
	document.addEventListener("keydown", (e) => {
		if (e.key !== "Escape" || !isOpen()) return;
		if (root.contains(document.activeElement)) trigger.focus();
		set(false, true);
	});
	root.addEventListener("focusout", (e) => {
		if (isOpen() && e.relatedTarget && !root.contains(e.relatedTarget as Node)) set(false, true);
	});
	addEventListener("scroll", () => isOpen() && trigger.getBoundingClientRect().bottom < 0 && set(false), { passive: true });

	let timer = 0;
	copy.addEventListener("click", async () => {
		try {
			await navigator.clipboard.writeText(copy.dataset.copy!);
		} catch {
			status.textContent = "Couldn't copy";
			return;
		}
		copy.setAttribute("data-copied", "");
		status.textContent = "Email copied";
		clearTimeout(timer);
		timer = window.setTimeout(() => {
			copy.removeAttribute("data-copied");
			status.textContent = "";
		}, COPIED_FOR);
	});
}
