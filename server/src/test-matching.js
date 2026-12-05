const { findMatchingOrganizations } = require("./services/organizationMatching");

async function test() {
    try {
        const areaId = "f304cfa4-9014-4aa9-a8fa-180910f05a1a";

        const results = await findMatchingOrganizations(
            ["medical", "legal"],
            areaId
        );

        console.log("Matching organizations:");
        console.table(results);

    } catch (error) {
        console.error(error.message);
    }
}

test();