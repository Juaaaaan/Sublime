import { expect, test } from '@playwright/test';

/** Visor de una pieza de `/joyeria` con los datos reales: abrir, ampliar, cerrar y foco. */

for (const width of [1280, 360]) {
  test(`the viewer opens, zooms and returns focus at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    await page.goto('/joyeria');

    const trigger = page.getByTestId('piece-view').first();
    await trigger.focus();
    await page.keyboard.press('Enter');

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    const box = (await dialog.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
    expect(box.y + box.height).toBeLessThanOrEqual(740);

    const stage = page.getByTestId('viewer-stage');
    await stage.click();
    await expect(stage).toHaveAttribute('aria-pressed', 'true');

    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });
}
