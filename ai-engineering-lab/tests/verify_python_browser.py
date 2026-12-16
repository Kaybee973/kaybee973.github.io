"""Exercise each progressive curriculum phase in Playwright with a local Chromium shell."""
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright, expect


LAB = Path(__file__).resolve().parents[1]
BASE = "http://localhost/curriculum/"


def local_asset(route):
    url = urlsplit(route.request.url)
    path = (LAB / url.path.lstrip("/")).resolve()
    if url.netloc != "localhost" or LAB not in path.parents:
        return route.abort()
    if path.is_dir():
        path /= "index.html"
    if path.is_file():
        return route.fulfill(path=path, content_type="text/javascript" if path.suffix == ".mjs" else None)
    return route.fulfill(status=404, body="Missing local file")


def answer(page, miss=False):
    # Select the keyed choices in the rendered controls. Submit via the keyboard.
    ids = page.evaluate("""async miss => {
      const {publications} = await import('./content/catalog.mjs');
      const scope = new URL(location.href).searchParams.get('lesson');
      const phase = publications.find(entry => entry.scopes.some(s => s.id === scope));
      const result = [];
      let missed = false;
      for (const card of document.querySelectorAll('#assessment-form fieldset')) {
        const input = card.querySelector('input');
        const q = phase.bank.questions.find(item => item.id === input.name);
        const wrong = miss && !missed;
        missed = true;
        result.push(q.id);
        if (q.type === 'number') {
          input.value = q.answer + (wrong ? 1 : 0);
        } else {
          const key = [].concat(q.answer);
          const incorrect = q.options.find(o => !key.includes(o.id)) ?? q.options[0];
          for (const option of card.querySelectorAll('input')) {
            if (wrong ? incorrect.id === option.value : key.includes(option.value)) option.click();
          }
        }
      }
      return result;
    }""", miss)
    assert ids and len(ids) == len(set(ids))
    expect(page.locator("#assessment-screen .review-option-results")).to_have_count(0)
    page.locator("#assessment-form button[type=submit]").press("Enter")
    expect(page.locator("#attempt-result")).to_be_focused()
    expect(page.locator("#attempt-result")).to_contain_text(f"{len(ids)-int(miss)} of {len(ids)} correct")
    return set(ids)


def run(page):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("response", lambda response: errors.append(response.url) if response.status >= 400 else None)
    page.route("**/*", local_asset)
    page.goto(BASE)
    expect(page.locator(".curriculum-path > li")).to_have_count(17)
    phases = page.evaluate("""async () => {
      const {publications} = await import('./content/catalog.mjs');
      return publications.filter(p => p.bank.progressive).map(p => ({
        number: Number(p.id.split('-')[0]), lessons: p.lessons.length,
        questions: p.scopes.at(-1).concepts.length, solution: p.practical.solution
      }));
    }""")
    assert phases
    for phase in phases:
        verify_phase(page, **phase)
    page.goto(BASE + "?lesson=ai-learning-paradigms#threshold-example")
    expect(page.locator("#threshold-example")).to_be_visible()
    expect(page.locator("#learning-status")).to_have_text("Not started")
    assert not errors, errors
    print("Passed legacy redirect and isolation of earlier progress")


def verify_phase(page, number, lessons, questions, solution):
    page.goto(BASE)
    links = page.locator(".curriculum-path > li").nth(number - 1).locator(".curriculum-lesson-list a")
    expect(links).to_have_count(lessons + 1)
    paths = links.evaluate_all("links => links.map(link => link.href)")
    for width in (360, 1280):
        page.set_viewport_size({"width": width, "height": 720})
        for path in paths:
            page.goto(path)
            expect(page.locator("#contents [aria-current=page]")).to_have_count(1)
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (path, width)
            assert page.evaluate("Array.from(document.images).every(i => i.complete && i.naturalWidth)")
            if path != paths[-1]:
                expect(page.locator(".review-lesson")).to_be_visible()
                assert page.evaluate("""[...document.querySelectorAll('article pre, article table')]
                    .every(el => el.scrollWidth <= el.clientWidth || el.tabIndex === 0)"""), path
            page.locator("[data-action=full]").press("Enter")
            expect(page.locator("#attempt-title")).to_be_focused()
            expect(page.locator(".question-card")).to_have_count(questions if path == paths[-1] else 10)
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (path, width)
            expect(page.locator("#assessment-screen .quiz-feedback")).to_have_count(0)
            page.locator("[data-action=leave]").press("Space")
            expect(page.locator("[data-action=full]")).to_be_focused()

    page.goto(paths[0])
    page.locator("[data-action=start-lesson]").press("Enter")
    expect(page.locator("#learning-status")).to_have_text("In progress")
    page.locator("#completed").press("Space")
    expect(page.locator("#learning-status")).to_have_text("Lesson completed")
    page.locator("[data-action=full]").press("Enter")
    page.keyboard.press("Tab")
    expect(page.locator("fieldset input").first).to_be_focused()
    page.locator("#assessment-form button[type=submit]").press("Enter")
    expect(page.locator("#attempt-result")).to_have_count(0)
    seen = answer(page, miss=True)
    expect(page.locator("#learning-status")).to_have_text("Needs revision")
    expect(page.locator("#assessment-screen")).to_contain_text("Expected answer")
    expect(page.locator("#history")).to_contain_text("1 missed out of 2")
    page.reload()
    page.locator("#revision-start").press("Space")
    fresh = answer(page)
    assert len(fresh) == 1 and not seen.intersection(fresh)
    seen.update(fresh)
    expect(page.locator("#history")).to_contain_text("Improved")
    expect(page.locator("#learning-status")).to_have_text("Mastered")
    page.reload()
    expect(page.locator("#learning-status")).to_have_text("Mastered")
    page.locator("[data-action=full]").press("Enter")
    second = answer(page)
    assert not seen.intersection(second)
    seen.update(second)
    for path in paths[1:-1]:
        page.goto(path)
        page.locator("#completed").press("Space")
    page.goto(paths[-1])
    expect(page.locator("#practical-feedback")).to_be_empty()
    page.locator("#practical-answer").fill("    ")
    page.locator("#practical-form button").press("Enter")
    expect(page.locator("#practical-answer")).to_be_focused()
    page.locator("#practical-answer").fill("Synthetic test run for rubric visibility.")
    page.locator("#practical-form button").press("Enter")
    expect(page.locator("#practical-rubric")).to_be_focused()
    expect(page.locator("#practical-feedback a")).to_have_attribute("href", solution)
    page.locator("[data-action=full]").press("Enter")
    exam = answer(page)
    assert len(exam) == questions and not seen.intersection(exam)
    page.reload()
    expect(page.locator("#learning-status")).to_have_text("Mastered")
    print(f"Phase {number} passed both widths, {len(paths)} routes, keyboard, feedback, retakes and mastery")


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        try:
            run(browser.new_page())
        finally:
            browser.close()
