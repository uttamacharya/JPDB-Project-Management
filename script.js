const projectId = document.getElementById("projectId");
const projectName = document.getElementById("projectName");
const assignedTo = document.getElementById("assignedTo");
const assignmentDate = document.getElementById("assignmentDate");
const deadline = document.getElementById("deadline");

const saveBtn = document.getElementById("saveBtn");
const updateBtn = document.getElementById("updateBtn");
const resetBtn = document.getElementById("resetBtn");

const connToken = "90933424|-31949147932318043|90904070";

const dbName = "COLLEGE-DB";
const relName = "PROJECT-TABLE";

const JPDB_IRL_URL = "/api/irl";
const JPDB_IML_URL = "/api/iml";

const otherFields = [
    projectName,
    assignedTo,
    assignmentDate,
    deadline
];

function enableFields() {
    otherFields.forEach(field => {
        field.disabled = false;
    });
}

function disableFields() {
    otherFields.forEach(field => {
        field.disabled = true;
    });
}

function clearForm() {
    projectId.value = "";
    projectName.value = "";
    assignedTo.value = "";
    assignmentDate.value = "";
    deadline.value = "";
}

function resetForm() {
    clearForm();

    projectId.disabled = false;

    disableFields();

    saveBtn.disabled = true;
    updateBtn.disabled = true;

    projectId.focus();
}


// Check Project ID in JPDB
projectId.addEventListener("blur", function () {

    const id = projectId.value.trim();

    if (id === "") {
        return;
    }

    console.log("Checking Project ID:", id);

    const data = {
        "Project-ID": id
    };

    const jsonStr = JSON.stringify(data);

    if (connToken === "") {
        console.error("Invalid Connection Token");
        return;
    }

    $.ajaxSetup({
        async: false
    });

    const getRequest = createGET_BY_KEYRequest(
        connToken,
        dbName,
        relName,
        jsonStr,
        false,
        false
    );

    const response = executeCommand(
        getRequest,
        JPDB_IRL_URL
    );

    console.log("JPDB Response:", response);

    $.ajaxSetup({
        async: true
    });


    // Record found
    if (response.status === 200) {

        console.log("Project found");

        const recordData = JSON.parse(response.data);

        const record = recordData.record;

        projectName.value = record["Project-Name"] || "";
        assignedTo.value = record["Assigned-To"] || "";
        assignmentDate.value = record["Assignment-Date"] || "";
        deadline.value = record["Deadline"] || "";

        projectId.disabled = true;

        enableFields();

        saveBtn.disabled = true;
        updateBtn.disabled = false;

        projectName.focus();

    }

    // Record not found
    else {

        console.log("Project not found - Save mode");

        enableFields();

        saveBtn.disabled = false;
        updateBtn.disabled = true;

        projectName.focus();
    }
});

// Save new project
saveBtn.addEventListener("click", function () {

    // Validate all fields
    if (
        projectId.value.trim() === "" ||
        projectName.value.trim() === "" ||
        assignedTo.value.trim() === "" ||
        assignmentDate.value === "" ||
        deadline.value === ""
    ) {
        alert("Please fill all fields.");
        return;
    }

    const projectData = {
        "Project-ID": projectId.value.trim(),
        "Project-Name": projectName.value.trim(),
        "Assigned-To": assignedTo.value.trim(),
        "Assignment-Date": assignmentDate.value,
        "Deadline": deadline.value
    };

    const jsonStr = JSON.stringify(projectData);

    $.ajaxSetup({
        async: false
    });

    // Create PUT request
    const putRequest = createPUTRequest(
        connToken,
        jsonStr,
        dbName,
        relName
    );

    // Send request to JPDB
    const response = executeCommand(
        putRequest,
        "/api/iml"
    );

    console.log("Save Response:", response);

    $.ajaxSetup({
        async: true
    });

    if (response.status === 200) {

        alert("Project saved successfully!");

        resetForm();

    } else {

        alert("Save failed: " + response.message);
    }
});

// Update existing project
updateBtn.addEventListener("click", function () {

    // Validate all fields
    if (
        projectName.value.trim() === "" ||
        assignedTo.value.trim() === "" ||
        assignmentDate.value === "" ||
        deadline.value === ""
    ) {
        alert("Please fill all fields.");
        return;
    }

    // Prepare project data
    const projectData = {
        "Project-Name": projectName.value.trim(),
        "Assigned-To": assignedTo.value.trim(),
        "Assignment-Date": assignmentDate.value,
        "Deadline": deadline.value
    };

    const jsonStr = JSON.stringify(projectData);

    // Execute JPDB request synchronously
    $.ajaxSetup({
        async: false
    });

    // P001 record number
    const recordNo = 1;

    // Create UPDATE request
    const updateRequest = createUPDATERecordRequest(
        connToken,
        jsonStr,
        dbName,
        relName,
        recordNo
    );

    console.log("Update Request:", updateRequest);

    // Send UPDATE request to JPDB
    const response = executeCommand(
        updateRequest,
        JPDB_IML_URL
    );

    console.log("Update Response:", response);

    // Restore default AJAX behavior
    $.ajaxSetup({
        async: true
    });

    // Handle response
    if (response && response.status === 200) {

        alert("Project updated successfully!");

        resetForm();

    } else {

        alert(
            "Update failed: " +
            (response?.message || "Unknown error")
        );
    }
});

// Reset button
resetBtn.addEventListener("click", function () {
    resetForm();
});
// Initial state
resetForm();