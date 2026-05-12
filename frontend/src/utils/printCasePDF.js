import { format } from 'date-fns';

export const printCaseToPDF = (caseData) => {
  // Create a new window for printing
  const printWindow = window.open('', '_blank');
  
  if (!printWindow) {
    alert('Please allow popups to download PDF');
    return;
  }

  // Generate HTML content
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Case Report - ${caseData.case.case_number}</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: Arial, sans-serif;
          padding: 20px;
          color: #333;
          line-height: 1.6;
        }
        
        .header {
          background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
          color: white;
          padding: 30px;
          text-align: center;
          border-radius: 10px;
          margin-bottom: 30px;
        }
        
        .header h1 {
          font-size: 28px;
          margin-bottom: 5px;
        }
        
        .header p {
          font-size: 14px;
          opacity: 0.9;
        }
        
        .section {
          margin-bottom: 30px;
          page-break-inside: avoid;
        }
        
        .section-title {
          background: #3b82f6;
          color: white;
          padding: 10px 15px;
          font-size: 18px;
          font-weight: bold;
          border-radius: 5px;
          margin-bottom: 15px;
        }
        
        .info-table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 20px;
        }
        
        .info-table tr {
          border-bottom: 1px solid #e5e7eb;
        }
        
        .info-table td {
          padding: 12px;
          vertical-align: top;
        }
        
        .info-table td:first-child {
          font-weight: bold;
          width: 180px;
          background: #f3f4f6;
        }
        
        .history-table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 15px;
        }
        
        .history-table th {
          background: #8b5cf6;
          color: white;
          padding: 12px;
          text-align: left;
          font-size: 14px;
        }
        
        .history-table td {
          padding: 10px 12px;
          border-bottom: 1px solid #e5e7eb;
          font-size: 13px;
        }
        
        .history-table tr:nth-child(even) {
          background: #f9fafb;
        }
        
        .badge {
          display: inline-block;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: bold;
        }
        
        .badge-pending {
          background: #fef3c7;
          color: #92400e;
        }
        
        .badge-in_progress {
          background: #dbeafe;
          color: #1e40af;
        }
        
        .badge-approved {
          background: #d1fae5;
          color: #065f46;
        }
        
        .badge-rejected {
          background: #fee2e2;
          color: #991b1b;
        }
        
        .badge-closed {
          background: #e5e7eb;
          color: #374151;
        }
        
        .badge-high {
          background: #fee2e2;
          color: #991b1b;
        }
        
        .badge-medium {
          background: #fef3c7;
          color: #92400e;
        }
        
        .badge-low {
          background: #e5e7eb;
          color: #374151;
        }
        
        .current-location {
          background: #dbeafe;
          border-left: 4px solid #3b82f6;
          padding: 15px;
          margin: 15px 0;
          border-radius: 5px;
        }
        
        .current-location strong {
          color: #1e40af;
          font-size: 16px;
        }
        
        .footer {
          margin-top: 40px;
          padding-top: 20px;
          border-top: 2px solid #e5e7eb;
          text-align: center;
          font-size: 12px;
          color: #6b7280;
        }
        
        .comment-box {
          background: #f9fafb;
          padding: 10px;
          margin-top: 5px;
          border-radius: 5px;
          font-style: italic;
          color: #4b5563;
        }
        
        @media print {
          body {
            padding: 0;
          }
          
          .no-print {
            display: none;
          }
          
          .section {
            page-break-inside: avoid;
          }
        }
      </style>
    </head>
    <body>
      <!-- Header -->
      <div class="header">
        <h1>🏛️ University E-Office System</h1>
        <p>Case Tracking Report</p>
        <p>Generated on: ${format(new Date(), 'MMMM dd, yyyy HH:mm')}</p>
      </div>

      <!-- Case Information Section -->
      <div class="section">
        <div class="section-title">📋 Case Information</div>
        <table class="info-table">
          <tr>
            <td>Case Number</td>
            <td><strong>${caseData.case.case_number}</strong></td>
          </tr>
          <tr>
            <td>Title</td>
            <td>${caseData.case.title}</td>
          </tr>
          <tr>
            <td>Description</td>
            <td>${caseData.case.description}</td>
          </tr>
          <tr>
            <td>Status</td>
            <td><span class="badge badge-${caseData.case.status}">${caseData.case.status.replace('_', ' ').toUpperCase()}</span></td>
          </tr>
          <tr>
            <td>Priority</td>
            <td><span class="badge badge-${caseData.case.priority}">${caseData.case.priority.toUpperCase()}</span></td>
          </tr>
          <tr>
            <td>Initiated By</td>
            <td>${caseData.case.initiated_by_name}</td>
          </tr>
          <tr>
            <td>Created Date</td>
            <td>${format(new Date(caseData.case.created_at), 'MMMM dd, yyyy HH:mm')}</td>
          </tr>
          ${caseData.case.closed_at ? `
          <tr>
            <td>Closed Date</td>
            <td>${format(new Date(caseData.case.closed_at), 'MMMM dd, yyyy HH:mm')}</td>
          </tr>
          ` : ''}
        </table>
        
        <!-- Current Location Highlight -->
        <div class="current-location">
          <strong>📍 Current Location:</strong> ${caseData.case.current_department_name}
        </div>
      </div>

      <!-- Case Movement History -->
      <div class="section">
        <div class="section-title">🔄 Case Movement History</div>
        <table class="history-table">
          <thead>
            <tr>
              <th style="width: 40px;">#</th>
              <th style="width: 150px;">Date & Time</th>
              <th style="width: 120px;">Action By</th>
              <th>Action</th>
              <th>Remarks</th>
            </tr>
          </thead>
          <tbody>
            ${caseData.history.map((item, index) => {
              let actionText = '';
              
              switch (item.action_type) {
                case 'created':
                  actionText = '📝 Case Created';
                  break;
                case 'forward':
                  actionText = `📤 Forwarded from <strong>${item.from_department_name || 'N/A'}</strong> to <strong>${item.to_department_name || 'N/A'}</strong>`;
                  break;
                case 'comment':
                  actionText = '💬 Comment Added';
                  break;
                case 'approve':
                  actionText = '✅ Case Approved';
                  break;
                case 'reject':
                  actionText = '❌ Case Rejected';
                  break;
                case 'status_change':
                  actionText = `🔄 Status changed to ${item.status_after || 'N/A'}`;
                  break;
                default:
                  actionText = item.action_type;
              }
              
              return `
                <tr>
                  <td style="text-align: center;">${index + 1}</td>
                  <td>${format(new Date(item.created_at), 'MMM dd, yyyy HH:mm')}</td>
                  <td>${item.action_by_name}</td>
                  <td>${actionText}</td>
                  <td>${item.comment ? `<div class="comment-box">${item.comment}</div>` : '-'}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>

      <!-- Attachments Section -->
      ${caseData.attachments && caseData.attachments.length > 0 ? `
      <div class="section">
        <div class="section-title">📎 Attachments (${caseData.attachments.length})</div>
        <table class="history-table">
          <thead>
            <tr>
              <th style="width: 40px;">#</th>
              <th>File Name</th>
              <th style="width: 150px;">Uploaded By</th>
              <th style="width: 120px;">Upload Date</th>
            </tr>
          </thead>
          <tbody>
            ${caseData.attachments.map((att, index) => `
              <tr>
                <td style="text-align: center;">${index + 1}</td>
                <td>${att.file_name}</td>
                <td>${att.uploaded_by_name}</td>
                <td>${format(new Date(att.created_at), 'MMM dd, yyyy')}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
      ` : ''}

      <!-- Footer -->
      <div class="footer">
        <p><strong>© 2024 University E-Office System</strong></p>
        <p>This is a confidential document generated from the Case Tracking System</p>
        <p style="margin-top: 10px;">Case Number: ${caseData.case.case_number} | Generated: ${format(new Date(), 'MMMM dd, yyyy HH:mm')}</p>
      </div>

      <!-- Print Button (Hidden when printing) -->
      <div class="no-print" style="position: fixed; bottom: 20px; right: 20px;">
        <button onclick="window.print()" style="background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%); color: white; padding: 15px 30px; border: none; border-radius: 10px; font-size: 16px; cursor: pointer; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
          🖨️ Print / Save as PDF
        </button>
      </div>

      <script>
        // Auto-trigger print dialog after page loads
        window.onload = function() {
          setTimeout(function() {
            window.print();
          }, 500);
        };
      </script>
    </body>
    </html>
  `;

  // Write content to new window
  printWindow.document.write(htmlContent);
  printWindow.document.close();
};