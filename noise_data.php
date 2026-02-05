<?php
header("Content-Type: application/json"); // Ensure JSON response

$servername = "localhost"; // Change if using online hosting
$username = "root"; 
$password = ""; 
$dbname = "noise_monitor";
$port = 3307; // Ensure this is an integer, not a string

// Create connection with correct port usage
$conn = new mysqli($servername, $username, $password, $dbname, $port);

// Check connection
if ($conn->connect_error) {
    die(json_encode(["status" => "error", "message" => "Database connection failed: " . $conn->connect_error]));
}

// Get POST data
$noise = isset($_POST["noise_level"]) ? intval($_POST["noise_level"]) : 0;

if ($noise > 0) {
    $sql = "INSERT INTO noise_data (noise_level) VALUES (?)"; // Use prepared statement
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("i", $noise);

    if ($stmt->execute()) {
        echo json_encode(["status" => "success", "message" => "Data stored successfully!"]);
    } else {
        echo json_encode(["status" => "error", "message" => "Database insert failed: " . $stmt->error]);
    }

    $stmt->close();
} else {
    echo json_encode(["status" => "error", "message" => "Invalid noise value!"]);
}

$conn->close();
?>
