import React from "react";


export default function HolidayList2026() {
  return (
    <div className="layout">
     

      {/* MAIN */}
      <main className="main">
        <h1>Public Holidays & Leave List – 2026</h1>

        <div className="card">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Day</th>
                <th>Holiday Name</th>
                <th>Type</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>01 Jan 2026</td>
                <td>Thu</td>
                <td>New Year’s Day</td>
                <td><span className="badge restricted">Restricted</span></td>
              </tr>
              <tr>
                <td>26 Jan 2026</td>
                <td>Mon</td>
                <td>Republic Day</td>
                <td><span className="badge national">National</span></td>
              </tr>
              <tr>
                <td>04 Mar 2026</td>
                <td>Wed</td>
                <td>Holi</td>
                <td><span className="badge gazetted">Gazetted</span></td>
              </tr>
              <tr>
                <td>31 Mar 2026</td>
                <td>Tue</td>
                <td>Mahavir Jayanti</td>
                <td><span className="badge gazetted">Gazetted</span></td>
              </tr>
              <tr>
                <td>03 Apr 2026</td>
                <td>Fri</td>
                <td>Good Friday</td>
                <td><span className="badge gazetted">Gazetted</span></td>
              </tr>
              <tr>
                <td>14 Apr 2026</td>
                <td>Tue</td>
                <td>Ambedkar Jayanti</td>
                <td><span className="badge gazetted">Gazetted</span></td>
              </tr>
              <tr>
                <td>01 May 2026</td>
                <td>Fri</td>
                <td>Buddha Purnima</td>
                <td><span className="badge gazetted">Gazetted</span></td>
              </tr>
              <tr>
                <td>15 Aug 2026</td>
                <td>Sat</td>
                <td>Independence Day</td>
                <td><span className="badge national">National</span></td>
              </tr>
              <tr>
                <td>02 Oct 2026</td>
                <td>Fri</td>
                <td>Gandhi Jayanti</td>
                <td><span className="badge national">National</span></td>
              </tr>
              <tr>
                <td>20 Oct 2026</td>
                <td>Tue</td>
                <td>Dussehra</td>
                <td><span className="badge gazetted">Gazetted</span></td>
              </tr>
              <tr>
                <td>08 Nov 2026</td>
                <td>Sun</td>
                <td>Diwali</td>
                <td><span className="badge gazetted">Gazetted</span></td>
              </tr>
              <tr>
                <td>25 Dec 2026</td>
                <td>Fri</td>
                <td>Christmas</td>
                <td><span className="badge national">National</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
