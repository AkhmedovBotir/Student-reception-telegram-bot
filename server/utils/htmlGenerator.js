function generateSubmissionHTML(application) {
  const formatDate = (date) => {
    return new Date(date).toLocaleString('uz-UZ', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return `
<!DOCTYPE html>
<html lang="uz">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Ariza - ${application.fullName}</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
        }
        .card {
            background: white;
            border-radius: 15px;
            padding: 30px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.2);
        }
        .header {
            text-align: center;
            border-bottom: 2px solid #4f46e5;
            padding-bottom: 20px;
            margin-bottom: 30px;
        }
        .logo {
            font-size: 28px;
            font-weight: bold;
            color: #4f46e5;
            margin-bottom: 5px;
        }
        .subtitle {
            color: #6b7280;
            font-size: 16px;
        }
        .info-table {
            width: 100%;
            border-collapse: collapse;
            margin: 20px 0;
        }
        .info-table td {
            padding: 12px;
            border-bottom: 1px solid #e5e7eb;
        }
        .info-table td:first-child {
            font-weight: 600;
            color: #374151;
            width: 30%;
        }
        .info-table td:last-child {
            color: #1f2937;
        }
        .status-badge {
            display: inline-block;
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 600;
            text-transform: uppercase;
        }
        .status-not-contacted {
            background: #fef3c7;
            color: #92400e;
        }
        .status-contacted {
            background: #d1fae5;
            color: #065f46;
        }
        .footer {
            text-align: center;
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #e5e7eb;
            color: #6b7280;
            font-size: 14px;
        }
        @media print {
            body {
                background: white;
                color: black;
            }
            .card {
                box-shadow: none;
                border: 1px solid #ccc;
            }
        }
    </style>
</head>
<body>
    <div class="card">
        <div class="header">
            <div class="logo">Sarget IT Academy</div>
            <div class="subtitle">O'quvchi arizasi</div>
        </div>

        <table class="info-table">
            <tr>
                <td>Ism va familiya:</td>
                <td><strong>${application.fullName}</strong></td>
            </tr>
            <tr>
                <td>Yoshi:</td>
                <td>${application.age}</td>
            </tr>
            <tr>
                <td>Telefon:</td>
                <td>${application.phone}</td>
            </tr>
            ${application.additionalPhone ? `
            <tr>
                <td>Qo'shimcha telefon:</td>
                <td>${application.additionalPhone}</td>
            </tr>
            ` : ''}
            <tr>
                <td>Maktab:</td>
                <td>${application.school}</td>
            </tr>
            <tr>
                <td>Sinf:</td>
                <td>${application.grade}</td>
            </tr>
            <tr>
                <td>Tuman:</td>
                <td>${application.district}</td>
            </tr>
            <tr>
                <td>To'liq manzil:</td>
                <td>${application.fullAddress}</td>
            </tr>
            <tr>
                <td>Tanlangan kurs:</td>
                <td><strong>${application.course}</strong></td>
            </tr>
            <tr>
                <td>Ariza holati:</td>
                <td>
                    <span class="status-badge status-${application.status.replace('_', '-')}">
                        ${application.status === 'contacted' ? 'Aloqaga chiqilgan' : 'Aloqaga chiqilmagan'}
                    </span>
                </td>
            </tr>
            <tr>
                <td>Ariza sanasi:</td>
                <td>${formatDate(application.createdAt)}</td>
            </tr>
            ${application.updatedAt && application.updatedAt !== application.createdAt ? `
            <tr>
                <td>Yangilangan:</td>
                <td>${formatDate(application.updatedAt)}</td>
            </tr>
            ` : ''}
            ${application.notes ? `
            <tr>
                <td>Izohlar:</td>
                <td>${application.notes}</td>
            </tr>
            ` : ''}
        </table>

        <div class="footer">
            <p>Ariza ID: ${application._id}</p>
            <p>Sarget IT Academy • ${new Date().getFullYear()}</p>
        </div>
    </div>
</body>
</html>`;
}

module.exports = {
  generateSubmissionHTML
};