import type { Meta, StoryObj } from '@storybook/react-vite';
import { DatePicker } from '@dev.leejinw/ui';

const labels = { openCalendar: '달력 열기', previousMonth: '이전 달', nextMonth: '다음 달', invalidDate: 'YYYY-MM-DD 형식의 날짜를 입력하세요.', outOfRange: '선택 가능한 기간을 확인하세요.' };
const meta = {
  title: 'Components/DatePicker',
  component: DatePicker,
  tags: ['autodocs'],
  decorators: [Story => <div style={{ maxWidth: 360 }}><Story /></div>],
  args: { label: '희망 날짜', name: 'date', locale: 'ko-KR', labels, hint: '날짜를 입력하거나 달력에서 선택하세요.' },
  parameters: { layout: 'padded', docs: { description: { component: '날짜 전용 입력. 값은 시간대 변환 없는 YYYY-MM-DD 문자열이며 달력 또는 직접 입력을 지원합니다.' } } },
} satisfies Meta<typeof DatePicker>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Selected: Story = { args: { defaultValue: '2027-01-15' } };
export const Bounded: Story = { args: { defaultValue: '2027-01-15', min: '2027-01-10', max: '2027-02-15', required: true } };
export const Error: Story = { args: { defaultValue: '2027-02-29', required: true } };
export const Disabled: Story = { args: { defaultValue: '2027-01-15', disabled: true } };
export const English: Story = { args: { label: 'Preferred date', locale: 'en-US', hint: 'Enter a date or open the calendar.', labels: { openCalendar: 'Open calendar', previousMonth: 'Previous month', nextMonth: 'Next month', invalidDate: 'Enter a valid YYYY-MM-DD date.', outOfRange: 'Check the available date range.' } } };
export const PeriodNavigation: Story = { args: { defaultValue: '2027-01-15', min: '2000-03-01', max: '2040-09-30', required: true } };
