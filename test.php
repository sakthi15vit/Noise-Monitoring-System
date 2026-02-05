<?php
$servername = "127.0.0.1"; // Use IP address instead of "localhost"
$username = "root";  // Change if using an online server
$password = "";      // Change if using an online server
$dbname = "noise_monitor";
$port = 3307;        // Set MySQL port explicitly

// Create connection
$conn = new mysqli($servername, $username, $password, $dbname, $port);

// Check connection
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

echo "✅ Connected to MySQL!";
