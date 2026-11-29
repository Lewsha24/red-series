// @ts-check
import { appRoot } from "@prisma/composer";
import { postgres, dataContract } from "@prisma/composer-prisma-cloud/orm";
import redSeriesContractJson from "./src/prisma/contract.json" with { type: "json" };
import redSeriesService from "./service.mjs";

export default appRoot("red-series", ({ provision }) => {
  const database = provision(
    postgres({
      name: "database",
      contract: dataContract(redSeriesContractJson),
      config: "./prisma.config.ts",
    }),
  );
  provision(redSeriesService, { id: "redseries", deps: { db: database } });
});
