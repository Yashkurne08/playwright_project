import { test, expect } from '@playwright/test';

test('Dynamic Dropdown Test', async ({ page }) => {

  //await page.goto('https://www.redbus.in/');
  await page.goto('https://www.redbus.in/', { waitUntil: 'domcontentloaded' });

  const srcPoint = page.getByRole('combobox', { name: 'From' });
  const destPoint = page.getByRole('combobox', { name: 'To' });

  // Source selection
  await srcPoint.fill('Pune');
  await page.waitForSelector('[role="option"]'); // wait for dropdown
  await srcPoint.press('ArrowDown');
  await srcPoint.press('Enter');

  await page.waitForTimeout(2000);

  // Destination selection
  await destPoint.fill('Kolhapur');
  await page.waitForSelector('[role="option"]');
  await page.locator('[role="option"]').first().click();
  //await destPoint.press('ArrowDown');
  //await destPoint.press('Enter');

  const expectedDay='8';
  const expectedMonthyear='July 2026';

  await page.locator("div[aria-label^='Select Date of Journey']").click();
  const monthyearLocator=await page.locator("p.monthYear___2b924f");

  await monthyearLocator.waitFor();
  while(true)
  {
    const monthyearText=await monthyearLocator.innerText();
    console.log('Current Month: ',monthyearText);

    if(monthyearText.trim()===expectedMonthyear)
    {
      break;
    }
    await page.locator("i[aria-label^='Next month']").click();
    await page.waitForTimeout(3000);
  }

  const allDates=page.locator("div.calendarDate:not([aria-disabled='true']) span");

  const count=await allDates.count();
  for(let i=0;i<count;i++)
  {
    const dayText=await allDates.nth(i).innerText();
    if(dayText===expectedDay)
    {
      await allDates.nth(i).click();
      console.log("Date Selected: ",expectedDay,expectedMonthyear);
      break;
    }
  }

  await page.waitForTimeout(3000);
  // Click search
  await page.getByRole('button', { name: 'Search buses' }).click();

  await expect(page.locator('[data-autoid="search-main"]')).toBeVisible();

  await page.waitForTimeout(5000);
  await page.getByRole('button',{name:/View seats/i}).first().click();
  //await page.locator('button[class*="primarybutton"]').first().click();
  //await expect(page.locator('div[class*="deckWrapper"]')).toHaveCount(2);
  //await expect(page.getByRole('main',{name:'Bus seat Layout'})).toBeVisible({timeout:10000});
  //await expect(dialog.locator('[aria-label="Bus seat layout"]')).toBeVisible({ timeout: 10000 });




  await page.waitForSelector("//*[contains(@class,'slContainer')]", { state: 'attached' });
  console.log('Seat Selection is Loaded');

  // Scroll to seat layout
  const seatLayout = page.locator("[class*='slContainer']").first();
  await seatLayout.scrollIntoViewIfNeeded();
  await page.waitForTimeout(2000);
  console.log('Scrolled to Seat Layout');

  // Find available seats — unreserved, not female-only, not male-only
  const availableSeats = page.locator(
    "[class*='deckWrapper'] span[aria-label*='unreserved']:not([aria-label*='reserved for female']):not([aria-label*='reserved for male'])"
  );

  const seatCount = await availableSeats.count();
  console.log(`Available Seats are :- ${seatCount}`);

  if (seatCount > 0) {
    const firstSeat = availableSeats.first();
    await firstSeat.scrollIntoViewIfNeeded();
    await firstSeat.click();
    console.log('Seat is Selected');
  } else {
    console.log('No seats available');
    
  }

  // Click boarding & dropping points button
  const boardingBtn = page.getByRole('button', { name: /Select boarding & dropping points/i });
  await expect(boardingBtn).toBeVisible({ timeout: 10000 });
  await boardingBtn.click();
  console.log('Seats Booked');

});