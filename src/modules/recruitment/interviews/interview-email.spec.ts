import {
  fillTemplate,
  interviewEmailValues,
  templateText,
} from './interview-email';

const interview = {
  candidateName: 'Ada Obi',
  companyName: 'Balogun Stores',
  jobTitle: 'Driver',
  recruiterName: 'Ngozi Obi',
  stage: 'tech',
  mode: 'virtual',
  scheduledFor: new Date('2027-01-14T09:00:00Z'),
  timeZone: 'Africa/Lagos',
  meetingLink: 'https://meet.example.com/abc',
  address: '12 Allen Avenue, Ikeja, Lagos',
};

const TEMPLATE = `Dear {{candidateName}},

Come to the {{stage}} interview for {{ jobTitle }}.

Date: {{interviewDate}}
Time: {{interviewTime}}
How: {{interviewMode}}
Link: {{meetingLink}}
Where: {{onsiteLocation}}

{{recruiterName}}{{somethingElse}}`;

describe('interview emails', () => {
  it('fill in a video interview, in the company’s time', () => {
    expect(fillTemplate(TEMPLATE, interviewEmailValues(interview))).toBe(
      `Dear Ada Obi,

Come to the technical interview for Driver.

Date: Thursday, 14 January 2027
Time: 10:00 AM (Lagos time)
How: Video call
Link: https://meet.example.com/abc

Ngozi Obi`,
    );
  });

  it('give the address and no link for one in person', () => {
    const text = fillTemplate(
      TEMPLATE,
      interviewEmailValues({ ...interview, mode: 'onsite' }),
    );
    expect(text).toContain('How: In person, 12 Allen Avenue, Ikeja, Lagos');
    expect(text).toContain('Where: 12 Allen Avenue, Ikeja, Lagos');
    expect(text).not.toContain('Link:');
  });

  it('come out plain from a template written in CentaHR', () => {
    const html = `<p>Hi {{candidateName}},</p>
<p>Bring:</p><ul><li><p>Your ID</p></li><li>A pen &amp; paper</li></ul>
<p>{{interviewDate}}<br>Link: {{meetingLink}}</p><p><strong>{{recruiterName}}</strong></p>`;
    expect(
      fillTemplate(
        templateText(html),
        interviewEmailValues({ ...interview, meetingLink: null }),
      ),
    ).toBe(`Hi Ada Obi,

Bring:

- Your ID
- A pen & paper

Thursday, 14 January 2027

Ngozi Obi`);
  });

  it('leave out the link when there isn’t one', () => {
    const text = fillTemplate(
      TEMPLATE,
      interviewEmailValues({ ...interview, meetingLink: null }),
    );
    expect(text).not.toContain('Link:');
    expect(text).not.toContain('{{');
  });
});
