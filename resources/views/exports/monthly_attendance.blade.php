<!DOCTYPE html>
<html>
<head>
    <title>Laporan Absensi</title>
    <style>
        body { font-family: sans-serif; font-size: 12px; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { border: 1px solid #000; padding: 6px; text-align: left; }
        th { background-color: #f2f2f2; }
        .text-center { text-align: center; }
        .text-right { text-align: right; }
        h2, h4 { margin: 0; text-align: center; }
    </style>
</head>
<body>
    <h2>Laporan Rekapitulasi Absensi & Penalti</h2>
    <h4>Periode: {{ $month }}</h4>

    <table>
        <thead>
            <tr>
                <th>No</th>
                <th>Nama Karyawan</th>
                <th class="text-center">Hadir</th>
                <th class="text-center">Izin</th>
                <th class="text-center">Sakit</th>
                <th class="text-center">Cuti</th>
                <th class="text-center">Alpha</th>
                <th class="text-center">Telat (x)</th>
                <th class="text-center">Jam Telat</th>
                <th class="text-right">Total Penalti (Rp)</th>
            </tr>
        </thead>
        <tbody>
            @foreach($data as $index => $row)
            <tr>
                <td class="text-center">{{ $index + 1 }}</td>
                <td>{{ $row['name'] }}</td>
                <td class="text-center">{{ $row['present'] }}</td>
                <td class="text-center">{{ $row['izin'] }}</td>
                <td class="text-center">{{ $row['sakit'] }}</td>
                <td class="text-center">{{ $row['cuti'] }}</td>
                <td class="text-center">{{ $row['alpha'] }}</td>
                <td class="text-center">{{ $row['late_count'] }}</td>
                <td class="text-center">{{ $row['total_late_hours'] }}</td>
                <td class="text-right">{{ number_format($row['penalty'], 0, ',', '.') }}</td>
            </tr>
            @endforeach
        </tbody>
    </table>
</body>
</html>